import {
  getReferralDashboard,
  getAdminReferrals,
  adminAssignReferral,
  ensureUserReferralCode,
  buildInviteLink,
} from "../services/referral.service.js";
import { sendServerError } from "../utils/safeError.js";

export const getMyReferrals = async (req, res) => {
  try {
    const limit = req.query.limit;
    const cursor = req.query.cursor;
    const dashboard = await getReferralDashboard(req.user._id, {
      limit,
      cursor,
    });
    return res.status(200).json({
      success: true,
      ...dashboard,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to load referrals.");
  }
};

/** Lightweight code + link for share sheets. */
export const getMyInviteLink = async (req, res) => {
  try {
    const code = await ensureUserReferralCode(req.user._id);
    return res.status(200).json({
      success: true,
      code,
      inviteLink: buildInviteLink(code),
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to load invite link.");
  }
};

/** Admin: list all referral attributions + counts. */
export const listAdminReferrals = async (req, res) => {
  try {
    const data = await getAdminReferrals({
      status: req.query.status,
      q: req.query.q,
      limit: req.query.limit,
      cursor: req.query.cursor,
    });
    return res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to load referral admin data.");
  }
};

/** Admin: attribute an unreferred user under a referrer. */
export const assignAdminReferral = async (req, res) => {
  try {
    const result = await adminAssignReferral({
      referrerUsername: req.body?.referrerUsername,
      referrerCode: req.body?.referrerCode,
      refereeUsername: req.body?.refereeUsername,
      refereeUserId: req.body?.refereeUserId,
    });

    if (!result?.ok) {
      const status =
        result?.code === "referrer_not_found" ||
        result?.code === "referee_not_found"
          ? 404
          : 400;
      return res.status(status).json({
        success: false,
        code: result?.code || "assign_failed",
        message: result?.message || "Could not assign referral.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        result.referral?.status === "qualified"
          ? "Referral assigned and marked qualified."
          : "Referral assigned (pending email verification).",
      referral: result.referral,
    });
  } catch (error) {
    return sendServerError(res, error, "Unable to assign referral.");
  }
};
