import Referral from "../models/referral.js";
import User from "../models/user.js";
import { getPublicFrontendUrl } from "../utils/publicAppUrls.js";
import {
  generateReferralCodeCandidate,
  normalizeReferralCode,
} from "../utils/referralCode.js";
import { findUserByUsername, normalizeUsername } from "../utils/username.js";
import { parseObjectIdInput } from "../utils/shortCode.js";
import { notify, personName, snapshotEntity } from "../utils/notify.js";

const CODE_MAX_ATTEMPTS = 12;
const LIST_DEFAULT_LIMIT = 20;
const LIST_MAX_LIMIT = 50;

/**
 * Ensure user has a unique referralCode. Safe under concurrent calls
 * (unique index + retry on duplicate key).
 */
export const ensureUserReferralCode = async (userOrId) => {
  const user =
    userOrId && typeof userOrId === "object" && userOrId._id
      ? userOrId
      : await User.findById(userOrId).select("referralCode username");

  if (!user) return null;
  if (user.referralCode) return user.referralCode;

  for (let attempt = 0; attempt < CODE_MAX_ATTEMPTS; attempt += 1) {
    const code = generateReferralCodeCandidate();
    try {
      const updated = await User.findOneAndUpdate(
        { _id: user._id, $or: [{ referralCode: null }, { referralCode: "" }, { referralCode: { $exists: false } }] },
        { $set: { referralCode: code } },
        { returnDocument: "after" }
      ).select("referralCode");
      if (updated?.referralCode) return updated.referralCode;

      const fresh = await User.findById(user._id).select("referralCode");
      if (fresh?.referralCode) return fresh.referralCode;
    } catch (err) {
      if (err?.code !== 11000) throw err;
    }
  }

  throw new Error("Unable to allocate referral code.");
};

export const buildInviteLink = (code) => {
  const normalized = normalizeReferralCode(code);
  if (!normalized) return "";
  return `${getPublicFrontendUrl()}/signup?ref=${encodeURIComponent(normalized)}`;
};

/**
 * Attach a pending referral at account creation (email / Google / Facebook).
 * Never throws to callers — signup must not fail because of referrals.
 */
export const attachReferralOnSignup = async ({
  refereeUser,
  referralCode,
}) => {
  try {
    if (!refereeUser?._id) return { attached: false };

    const code = normalizeReferralCode(referralCode);
    if (!code) return { attached: false };

    if (refereeUser.referredBy) {
      return { attached: false, reason: "already_attributed" };
    }

    const referrer = await User.findOne({ referralCode: code })
      .select("_id username name status referralCode")
      .lean();

    if (!referrer) return { attached: false, reason: "invalid_code" };
    if (String(referrer._id) === String(refereeUser._id)) {
      return { attached: false, reason: "same_user" };
    }
    if (referrer.status === "banned" || referrer.status === "suspended") {
      return { attached: false, reason: "referrer_inactive" };
    }

    const existing = await Referral.findOne({ referee: refereeUser._id })
      .select("_id")
      .lean();
    if (existing) return { attached: false, reason: "already_attributed" };

    await User.updateOne(
      {
        _id: refereeUser._id,
        $or: [{ referredBy: null }, { referredBy: { $exists: false } }],
      },
      { $set: { referredBy: referrer._id } }
    );

    try {
      await Referral.create({
        referrer: referrer._id,
        referee: refereeUser._id,
        codeUsed: code,
        status: "pending",
      });
    } catch (err) {
      if (err?.code === 11000) {
        return { attached: false, reason: "already_attributed" };
      }
      throw err;
    }

    return { attached: true, referrerId: referrer._id };
  } catch (err) {
    console.error("[referral] attach failed:", err?.message || err);
    return { attached: false, reason: "error" };
  }
};

/**
 * Admin-only: attribute an existing unreferred user under a referrer.
 * Does not notify. Qualifies immediately when referee email is verified.
 */
export const adminAssignReferral = async ({
  referrerUsername,
  referrerCode,
  refereeUsername,
  refereeUserId,
} = {}) => {
  const code = normalizeReferralCode(referrerCode);
  const referrerHandle = normalizeUsername(referrerUsername);

  let referrer = null;
  // Prefer username when provided so a handle cannot collide with another user's code.
  if (referrerHandle) {
    referrer = await findUserByUsername(referrerHandle, {
      select: "_id username name email avatar status referralCode",
      status: null,
      lean: true,
    });
  }
  if (!referrer && code) {
    referrer = await User.findOne({ referralCode: code })
      .select("_id username name email avatar status referralCode")
      .lean();
  }

  if (!referrer) {
    return {
      ok: false,
      code: "referrer_not_found",
      message: "Referrer not found. Use a valid username or referral code.",
    };
  }

  if (!referrer.referralCode) {
    const ensured = await ensureUserReferralCode(referrer._id);
    referrer = { ...referrer, referralCode: ensured };
  }

  if (referrer.status === "banned" || referrer.status === "suspended") {
    return {
      ok: false,
      code: "referrer_inactive",
      message: "Referrer account is banned or suspended.",
    };
  }

  const refereeId = parseObjectIdInput(refereeUserId);
  const refereeHandle = normalizeUsername(refereeUsername);
  let referee = null;
  if (refereeId) {
    referee = await User.findById(refereeId)
      .select(
        "_id username name email avatar status referralCode referredBy isEmailVerified"
      )
      .lean();
  } else if (refereeHandle) {
    referee = await findUserByUsername(refereeHandle, {
      select:
        "_id username name email avatar status referralCode referredBy isEmailVerified",
      status: null,
      lean: true,
    });
  }

  if (!referee) {
    return {
      ok: false,
      code: "referee_not_found",
      message: "Referee user not found.",
    };
  }

  if (String(referrer._id) === String(referee._id)) {
    return {
      ok: false,
      code: "same_user",
      message: "A user cannot refer themselves.",
    };
  }

  if (referee.referredBy) {
    return {
      ok: false,
      code: "already_attributed",
      message: "This user already has a referrer. Overwrite is not allowed.",
    };
  }

  const existing = await Referral.findOne({ referee: referee._id })
    .select("_id")
    .lean();
  if (existing) {
    return {
      ok: false,
      code: "already_attributed",
      message: "This user already has a referral attribution.",
    };
  }

  const qualified = Boolean(referee.isEmailVerified);
  const now = new Date();
  const usedCode = normalizeReferralCode(referrer.referralCode);

  const updated = await User.updateOne(
    {
      _id: referee._id,
      $or: [{ referredBy: null }, { referredBy: { $exists: false } }],
    },
    { $set: { referredBy: referrer._id } }
  );

  if (!updated.modifiedCount && !updated.matchedCount) {
    return {
      ok: false,
      code: "already_attributed",
      message: "This user already has a referrer. Overwrite is not allowed.",
    };
  }

  // Race: another writer set referredBy between our read and update.
  if (!updated.modifiedCount) {
    const fresh = await User.findById(referee._id).select("referredBy").lean();
    if (fresh?.referredBy) {
      return {
        ok: false,
        code: "already_attributed",
        message: "This user already has a referrer. Overwrite is not allowed.",
      };
    }
  }

  let referral;
  try {
    referral = await Referral.create({
      referrer: referrer._id,
      referee: referee._id,
      codeUsed: usedCode,
      status: qualified ? "qualified" : "pending",
      qualifiedAt: qualified ? now : null,
      notifiedAt: null,
      source: "admin",
    });
  } catch (err) {
    if (err?.code === 11000) {
      return {
        ok: false,
        code: "already_attributed",
        message: "This user already has a referral attribution.",
      };
    }
    throw err;
  }

  return {
    ok: true,
    referral: {
      id: String(referral._id),
      status: referral.status,
      codeUsed: referral.codeUsed,
      source: referral.source,
      createdAt: referral.createdAt,
      qualifiedAt: referral.qualifiedAt,
      referrer: mapReferralPerson(referrer),
      referee: mapReferralPerson(referee),
    },
  };
};

/**
 * Move pending → qualified once email is verified. Idempotent.
 * Notifies referrer at most once.
 */
export const qualifyReferralForUser = async (refereeUser, { io } = {}) => {
  try {
    if (!refereeUser?._id) return { qualified: false };

    const referral = await Referral.findOneAndUpdate(
      { referee: refereeUser._id, status: "pending" },
      {
        $set: {
          status: "qualified",
          qualifiedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );

    if (!referral) {
      const already = await Referral.findOne({
        referee: refereeUser._id,
        status: "qualified",
      })
        .select("_id notifiedAt")
        .lean();
      return {
        qualified: Boolean(already),
        alreadyQualified: Boolean(already),
      };
    }

    if (!refereeUser.referredBy) {
      await User.updateOne(
        { _id: refereeUser._id },
        { $set: { referredBy: referral.referrer } }
      );
    }

    if (!referral.notifiedAt) {
      const marked = await Referral.findOneAndUpdate(
        { _id: referral._id, notifiedAt: null },
        { $set: { notifiedAt: new Date() } },
        { returnDocument: "after" }
      );

      if (marked) {
        await notify({
          io,
          recipientId: referral.referrer,
          actor: refereeUser,
          type: "referral_qualified",
          title: `${personName(refereeUser)} joined via your invite`,
          body: "Someone signed up with your Fointer invite link.",
          entity: snapshotEntity("user", refereeUser),
        });
      }
    }

    return { qualified: true, referralId: referral._id };
  } catch (err) {
    console.error("[referral] qualify failed:", err?.message || err);
    return { qualified: false, reason: "error" };
  }
};

export const countQualifiedReferrals = async (userId) => {
  if (!userId) return 0;
  return Referral.countDocuments({
    referrer: userId,
    status: "qualified",
  });
};

const mapReferralPerson = (user) =>
  user
    ? {
        id: String(user._id),
        username: user.username || "",
        name: user.name || "",
        email: user.email || "",
        avatar: user.avatar || "",
        status: user.status || "",
        referralCode: user.referralCode || "",
      }
    : null;

/** Referrers with the most email-verified referrals, highest first. */
export const getQualifiedReferralLeaders = async (limit = 10) => {
  const take = Math.min(Math.max(Number(limit) || 10, 1), 25);
  const grouped = await Referral.aggregate([
    { $match: { status: "qualified" } },
    { $group: { _id: "$referrer", qualified: { $sum: 1 } } },
    { $sort: { qualified: -1, _id: 1 } },
    { $limit: take },
  ]);
  if (!grouped.length) return [];

  const users = await User.find({ _id: { $in: grouped.map((row) => row._id) } })
    .select("username name email avatar status referralCode")
    .lean();
  const userById = new Map(users.map((user) => [String(user._id), user]));

  return grouped.map((row, index) => ({
    rank: index + 1,
    qualified: row.qualified,
    referrer: mapReferralPerson(userById.get(String(row._id))),
  }));
};

/**
 * Admin list: all referrals with optional status / q filters + cursor pagination.
 */
export const getAdminReferrals = async ({
  status,
  q,
  limit = LIST_DEFAULT_LIMIT,
  cursor,
} = {}) => {
  const take = Math.min(
    Math.max(Number(limit) || LIST_DEFAULT_LIMIT, 1),
    LIST_MAX_LIMIT
  );
  const filter = {};
  const statusNorm = String(status || "")
    .trim()
    .toLowerCase();
  if (statusNorm === "pending" || statusNorm === "qualified") {
    filter.status = statusNorm;
  }
  if (cursor) {
    const cursorDate = new Date(cursor);
    if (!Number.isNaN(cursorDate.getTime())) {
      filter.createdAt = { $lt: cursorDate };
    }
  }

  const queryText = String(q || "").trim();
  if (queryText) {
    const code = normalizeReferralCode(queryText);
    const userFilter = {
      $or: [
        { username: new RegExp(queryText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
        { name: new RegExp(queryText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
        { email: new RegExp(queryText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
      ],
    };
    if (code) userFilter.$or.push({ referralCode: code });
    const matchedUsers = await User.find(userFilter).select("_id").limit(50).lean();
    const ids = matchedUsers.map((u) => u._id);
    if (!ids.length && code) {
      filter.codeUsed = code;
    } else if (!ids.length) {
      const [total, pending, qualified, leaders] = await Promise.all([
        Referral.countDocuments({}),
        Referral.countDocuments({ status: "pending" }),
        Referral.countDocuments({ status: "qualified" }),
        getQualifiedReferralLeaders(),
      ]);
      return {
        stats: { total, pending, qualified },
        leaders,
        referrals: [],
        nextCursor: null,
      };
    } else {
      filter.$or = [{ referrer: { $in: ids } }, { referee: { $in: ids } }];
      if (code) filter.$or.push({ codeUsed: code });
    }
  }

  const [total, pending, qualified, leaders, rows] = await Promise.all([
    Referral.countDocuments({}),
    Referral.countDocuments({ status: "pending" }),
    Referral.countDocuments({ status: "qualified" }),
    getQualifiedReferralLeaders(),
    Referral.find(filter)
      .sort({ createdAt: -1 })
      .limit(take + 1)
      .populate("referrer", "username name email avatar status referralCode")
      .populate("referee", "username name email avatar status")
      .lean(),
  ]);

  const hasMore = rows.length > take;
  const page = hasMore ? rows.slice(0, take) : rows;
  const nextCursor = hasMore
    ? page[page.length - 1]?.createdAt?.toISOString?.() || null
    : null;

  return {
    stats: { total, pending, qualified },
    leaders,
    referrals: page.map((row) => ({
      id: String(row._id),
      status: row.status,
      codeUsed: row.codeUsed,
      source: row.source || "signup",
      createdAt: row.createdAt,
      qualifiedAt: row.qualifiedAt,
      notifiedAt: row.notifiedAt,
      referrer: mapReferralPerson(row.referrer),
      referee: mapReferralPerson(row.referee),
    })),
    nextCursor,
  };
};

export const getReferralDashboard = async (
  userId,
  { limit = LIST_DEFAULT_LIMIT, cursor } = {}
) => {
  const code = await ensureUserReferralCode(userId);
  const take = Math.min(
    Math.max(Number(limit) || LIST_DEFAULT_LIMIT, 1),
    LIST_MAX_LIMIT
  );

  const filter = { referrer: userId };
  if (cursor) {
    const cursorDate = new Date(cursor);
    if (!Number.isNaN(cursorDate.getTime())) {
      filter.createdAt = { $lt: cursorDate };
    }
  }

  const [qualifiedCount, pendingCount, rows] = await Promise.all([
    Referral.countDocuments({ referrer: userId, status: "qualified" }),
    Referral.countDocuments({ referrer: userId, status: "pending" }),
    Referral.find(filter)
      .sort({ createdAt: -1 })
      .limit(take + 1)
      .populate("referee", "username name avatar status")
      .lean(),
  ]);

  const hasMore = rows.length > take;
  const page = hasMore ? rows.slice(0, take) : rows;
  const nextCursor = hasMore
    ? page[page.length - 1]?.createdAt?.toISOString?.() || null
    : null;

  return {
    code,
    inviteLink: buildInviteLink(code),
    stats: {
      qualified: qualifiedCount,
      pending: pendingCount,
      total: qualifiedCount + pendingCount,
    },
    referrals: page.map((row) => ({
      id: row._id,
      status: row.status,
      codeUsed: row.codeUsed,
      createdAt: row.createdAt,
      qualifiedAt: row.qualifiedAt,
      referee: row.referee
        ? {
            id: row.referee._id,
            username: row.referee.username || "",
            name: row.referee.name || "",
            avatar: row.referee.avatar || "",
          }
        : null,
    })),
    nextCursor,
  };
};
