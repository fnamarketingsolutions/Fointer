import mongoose from "mongoose";
import Community, { COMMUNITY_TYPES } from "../models/community.js";
import CommunityMember from "../models/communityMember.js";
import CommunityJoinRequest from "../models/communityJoinRequest.js";
import CommunityInvite from "../models/communityInvite.js";
import User from "../models/user.js";
import Channel from "../models/channel.js";
import Subchannel from "../models/subchannel.js";
import Post from "../models/post.js";
import Comment from "../models/comment.js";
import Reaction from "../models/reaction.js";
import Reshare from "../models/reshare.js";
import LiveEvent from "../models/liveEvent.js";
import LiveMessage from "../models/liveMessage.js";
import Report from "../models/report.js";
import { destroyManyFromS3, acceptSignedImageValue, acceptSignedImageList } from "../utils/s3.js";
import {
  getMembership,
  getEffectiveMemberRole,
  getBannedMembership,
  canManageCommunity,
  canInviteToCommunity,
  canModerateCommunity,
  canViewCommunity,
  getActorCommunityRole,
  OPEN_FEED_COMMUNITY_TYPES,
} from "../utils/communityPermissions.js";
import { adjustMemberCount } from "../utils/communityCounters.js";
import { getHotSnapshot } from "../utils/hotReadCache.js";
import { escapeRegex } from "../utils/validate.js";
import {
  parsePagination,
  resolveSort,
  buildPaginationMeta,
} from "../utils/pagination.js";
import { resolveDocumentId, parseObjectIdInput } from "../utils/shortCode.js";
import {
  getManageCommunityIncomingUrl,
  getManageCommunityMembersUrl,
  sendJoinRequestReceivedEmail,
  sendCommunityInviteAcceptedEmail,
  sendCommunityInviteDeclinedEmail,
} from "../utils/sendVerificationEmail.js";
import { sendServerError } from "../utils/safeError.js";
import { respondIfBanned } from "../utils/bannedKeywords.js";
import {
  notify,
  notifyMany,
  getCommunityStewardIds,
  personName,
} from "../utils/notify.js";
import {
  formatInvite,
  resolveInviteeUser,
  assertInviteeEligible,
  createAndDeliverCommunityInvite,
} from "../utils/communityInviteService.js";

const COMMUNITY_SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  name: { name: 1 },
};

const MAX_GALLERY_IMAGES = 5;

// ==========================================
// CENTRALIZED HELPERS & FORMATTERS
// ==========================================

/**
 * Standard populate array used across detail & listing endpoints.
 * Channel / subchannels are stored as name strings on the community document.
 */
const COMMUNITY_POPULATE_STDLIB = [
  { path: "owner", select: "username name email avatar" },
];

/**
 * Helper function to query and fully populate community references
 */
const getPopulatedCommunity = async (id) => {
  return await Community.findById(id).populate(COMMUNITY_POPULATE_STDLIB);
};

/**
 * Resolve channel + subchannel ObjectIds from the client into display names
 * that are persisted on the community document.
 */
const resolveChannelAndSubchannelNames = async (channelInput, subchannelsInput) => {
  const channelId = String(channelInput || "").trim();
  if (!channelId || !mongoose.Types.ObjectId.isValid(channelId)) {
    return {
      error: { status: 400, message: "A valid channel is required." },
    };
  }

  const channelDoc = await Channel.findById(channelId);
  if (!channelDoc) {
    return {
      error: { status: 400, message: "Selected channel was not found." },
    };
  }

  const rawSubchannels = Array.isArray(subchannelsInput)
    ? subchannelsInput
    : subchannelsInput
    ? [subchannelsInput]
    : [];

  const subchannelIds = [
    ...new Set(
      rawSubchannels.map((id) => String(id || "").trim()).filter(Boolean)
    ),
  ];

  if (subchannelIds.length < 1 || subchannelIds.length > 5) {
    return {
      error: {
        status: 400,
        message: "Select between 1 and 5 subchannels.",
      },
    };
  }

  if (subchannelIds.some((id) => !mongoose.Types.ObjectId.isValid(id))) {
    return {
      error: {
        status: 400,
        message: "One or more subchannels are invalid.",
      },
    };
  }

  const subchannelDocs = await Subchannel.find({
    _id: { $in: subchannelIds },
    channel: channelId,
  });

  if (subchannelDocs.length !== subchannelIds.length) {
    return {
      error: {
        status: 400,
        message: "All subchannels must belong to the selected channel.",
      },
    };
  }

  // Preserve client selection order
  const nameById = new Map(
    subchannelDocs.map((doc) => [String(doc._id), doc.name])
  );

  return {
    channelName: channelDoc.name,
    subchannelNames: subchannelIds
      .map((id) => nameById.get(id))
      .filter(Boolean),
    channelDoc,
  };
};

const normalizeTags = (tags) => {
  if (!tags) return [];
  const list = Array.isArray(tags) ? tags : String(tags).split(",");
  return [
    ...new Set(
      list
        .map((tag) => String(tag).trim().toLowerCase())
        .filter(Boolean)
    ),
  ];
};

const formatUserRef = (user, fallbackId, { includeEmail = false } = {}) => {
  if (user && typeof user === "object" && user._id) {
    const ref = {
      id: user._id,
      username: user.username,
      name: user.name,
      avatar: user.avatar || "",
      isDeleted: false,
    };
    if (includeEmail && user.email) {
      ref.email = user.email;
    }
    return ref;
  }
  if (!fallbackId && !user) return null;
  return {
    id: fallbackId || (typeof user === "object" ? null : user) || null,
    username: "",
    name: "Deleted User",
    avatar: "",
    isDeleted: true,
  };
};

const formatChannelRef = (channel) => {
  if (!channel) return null;
  // Legacy populated ObjectId ref
  if (typeof channel === "object" && (channel._id || channel.name)) {
    return {
      id: channel._id || channel.id || undefined,
      name: channel.name || String(channel._id || ""),
    };
  }
  // Stored as name string
  return { name: String(channel) };
};

const formatSubchannelRefs = (subchannels = []) =>
  (subchannels || []).map((item) => {
    if (item && typeof item === "object" && (item._id || item.name)) {
      return {
        id: item._id || item.id || undefined,
        name: item.name || String(item._id || ""),
      };
    }
    // Stored as name string
    return { name: String(item) };
  });

/**
 * Universal community formatter: includes channel and subchannels details
 * so the community detail page can cleanly render them above "About".
 */
const formatCommunity = (community, extras = {}) => {
  const owner = community.owner;
  const ownerId =
    owner && typeof owner === "object" && owner._id
      ? owner._id
      : community.owner;

  return {
    id: community._id,
    shortCode: community.shortCode || "",
    name: community.name,
    description: community.description || "",
    rules: community.rules || "",
    tags: community.tags || [],
    coverImage: community.coverImage || "",
    galleryImages: community.galleryImages || [],
    type: community.type,
    channel: formatChannelRef(community.channel),
    subchannels: formatSubchannelRefs(community.subchannels),
    owner: formatUserRef(owner, ownerId),
    memberCount: extras.memberCount ?? community.memberCount ?? 0,
    createdAt: community.createdAt,
    updatedAt: community.updatedAt,
    ...extras,
  };
};

const formatCommunityInvite = (invite) => formatInvite(invite, formatCommunity);

const formatJoinRequest = (request) => ({
  id: request._id,
  status: request.status,
  message: request.message || "",
  createdAt: request.createdAt,
  updatedAt: request.updatedAt,
  user: formatUserRef(request.user, request.user, { includeEmail: true }),
});

const getMemberCounts = async (communityIds) => {
  if (!communityIds.length) return {};

  const counts = await CommunityMember.aggregate([
    {
      $match: {
        community: { $in: communityIds },
        status: "active",
      },
    },
    {
      $group: {
        _id: "$community",
        count: { $sum: 1 },
      },
    },
  ]);

  return counts.reduce((acc, row) => {
    acc[String(row._id)] = row.count;
    return acc;
  }, {});
};

/** Rank matching communities by the stored member count. */
const findCommunitiesByMemberCount = async (filter, { skip = 0, limit }) => {
  const communities = await Community.find(filter)
    .sort({ memberCount: -1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate(COMMUNITY_POPULATE_STDLIB)
    .lean();

  const countMap = Object.fromEntries(
    communities.map((community) => [
      String(community._id),
      community.memberCount || 0,
    ])
  );

  return { communities, countMap };
};

const placeholderGrowthSeries = () =>
  ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((label) => ({ label, value: 0 }));

// ==========================================
// CONTROLLERS
// ==========================================

export const createCommunity = async (req, res) => {
  try {
    const {
      name,
      description,
      rules,
      tags,
      coverImage,
      galleryImages,
      type,
      channel: channelInput,
      subchannels: subchannelsInput,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Community name is required.",
      });
    }

    if (
      await respondIfBanned(
        res,
        name,
        description,
        rules,
        ...(Array.isArray(tags) ? tags : [tags])
      )
    ) {
      return;
    }

    const channelId = String(channelInput || "").trim();
    const resolved = await resolveChannelAndSubchannelNames(
      channelId,
      subchannelsInput
    );
    if (resolved.error) {
      return res.status(resolved.error.status).json({
        success: false,
        message: resolved.error.message,
      });
    }

    const communityType = type || "public";
    if (!COMMUNITY_TYPES.includes(communityType)) {
      return res.status(400).json({
        success: false,
        message: `Invalid community type. Allowed: ${COMMUNITY_TYPES.join(", ")}.`,
      });
    }

    const galleryLimit = Array.isArray(galleryImages)
      ? galleryImages.length
      : 0;
    if (galleryLimit > MAX_GALLERY_IMAGES) {
      return res.status(400).json({
        success: false,
        message: `You can add up to ${MAX_GALLERY_IMAGES} gallery images.`,
      });
    }

    const acceptedCover = acceptSignedImageValue(
      req.user._id,
      coverImage,
      ""
    );
    if (!acceptedCover.ok) {
      return res.status(400).json({
        success: false,
        message: acceptedCover.message,
      });
    }
    const acceptedGallery = acceptSignedImageList(
      req.user._id,
      galleryImages,
      []
    );
    if (!acceptedGallery.ok) {
      return res.status(400).json({
        success: false,
        message: acceptedGallery.message,
      });
    }

    const community = await Community.create({
      name: name.trim(),
      description: description?.trim() || "",
      rules: rules?.trim() || "",
      tags: normalizeTags(tags),
      coverImage: acceptedCover.url,
      galleryImages: acceptedGallery.urls,
      type: communityType,
      channel: resolved.channelName,
      subchannels: resolved.subchannelNames,
      owner: req.user._id,
      memberCount: 1,
    });

    await CommunityMember.create({
      community: community._id,
      user: req.user._id,
      role: "owner",
      status: "active",
    });

    const populatedCommunity = await getPopulatedCommunity(community._id);

    return res.status(201).json({
      success: true,
      message: "Community created successfully.",
      community: formatCommunity(populatedCommunity, { memberCount: 1 }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listMyCommunities = async (req, res) => {
  try {
    const { manage } = req.query;
    const hot = getHotSnapshot();
    if (manage !== "true" && Array.isArray(hot?.allCommunities)) {
      const viewerKey = String(req.user._id);
      const rows = hot.allCommunities
        .filter(
          (community) =>
            String(community.owner?._id || community.owner) === viewerKey
        )
        .sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      return res.status(200).json({
        success: true,
        communities: rows.map((community) =>
          formatCommunity(community, {
            memberCount: community.memberCount || 0,
            membershipRole: "owner",
          })
        ),
      });
    }
    let communities;

    if (manage === "true") {
      const memberships = await CommunityMember.find({
        user: req.user._id,
        status: "active",
        role: { $in: ["owner", "moderator"] },
      });

      const now = new Date();
      const activeMemberships = memberships.filter((m) => {
        if (m.role === "owner") return true;
        if (
          m.role === "moderator" &&
          (!m.moderatorExpiresAt || new Date(m.moderatorExpiresAt) > now)
        ) {
          return true;
        }
        return false;
      });

      const communityIds = activeMemberships.map((m) => m.community);
      const roleByCommunity = activeMemberships.reduce((acc, m) => {
        acc[String(m.community)] = getEffectiveMemberRole(m) || m.role;
        return acc;
      }, {});

      communities = await Community.find({ _id: { $in: communityIds } })
        .populate(COMMUNITY_POPULATE_STDLIB)
        .sort({ createdAt: -1 });

      const countMap = await getMemberCounts(communities.map((c) => c._id));

      return res.status(200).json({
        success: true,
        communities: communities.map((community) =>
          formatCommunity(community, {
            memberCount: countMap[String(community._id)] || 0,
            membershipRole: roleByCommunity[String(community._id)] || "member",
          })
        ),
      });
    }

    communities = await Community.find({ owner: req.user._id })
      .populate(COMMUNITY_POPULATE_STDLIB)
      .sort({ createdAt: -1 });

    const countMap = await getMemberCounts(communities.map((c) => c._id));

    return res.status(200).json({
      success: true,
      communities: communities.map((community) =>
        formatCommunity(community, {
          memberCount: countMap[String(community._id)] || 0,
          membershipRole: "owner",
        })
      ),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listAllCommunities = async (req, res) => {
  try {
    const q = String(req.query.q || req.query.search || "").trim();
    const type = String(req.query.type || "").trim().toLowerCase();
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 25,
      maxLimit: 100,
    });

    const filter = {};
    if (type && type !== "all" && COMMUNITY_TYPES.includes(type)) {
      filter.type = type;
    }
    if (q) {
      filter.name = new RegExp(escapeRegex(q), "i");
    }

    const listSelect =
      "name description type coverImage shortCode memberCount owner channel subchannels createdAt updatedAt";

    const [communities, total, typeCountsRaw] = await Promise.all([
      Community.find(filter)
        .select(listSelect)
        .populate(COMMUNITY_POPULATE_STDLIB)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Community.countDocuments(filter),
      Community.aggregate([
        { $group: { _id: "$type", count: { $sum: 1 } } },
      ]),
    ]);

    const typeCounts = {
      all: 0,
      public: 0,
      private_invite: 0,
      private_request: 0,
    };
    for (const row of typeCountsRaw) {
      const key = String(row?._id || "");
      const count = Number(row?.count) || 0;
      typeCounts.all += count;
      if (key in typeCounts) typeCounts[key] = count;
    }

    return res.status(200).json({
      success: true,
      communities: communities.map((community) =>
        formatCommunity(community, {
          memberCount: community.memberCount ?? 0,
          rules: "",
          galleryImages: [],
          tags: community.tags || [],
        })
      ),
      typeCounts,
      pagination: buildPaginationMeta({ page, limit, total }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const getCommunity = async (req, res) => {
  try {
    const hot = getHotSnapshot();
    const cached = cachedCommunity(hot, req.params.id);
    if (cached && String(req.user?.role || "").toLowerCase() !== "admin") {
      const membership = membershipFromCache(hot, req.user._id, cached._id);
      const isMember = Boolean(getEffectiveMemberRole(membership));
      if (!canViewCommunity(cached, req.user, membership)) {
        return res.status(403).json({
          success: false,
          message: "You do not have access to this community.",
        });
      }
      const formatted = formatCommunity(cached, {
        memberCount: cached.memberCount || 0,
        isMember,
        membershipRole: membership ? getEffectiveMemberRole(membership) : null,
      });
      if (formatted.owner && typeof formatted.owner === "object" && !canManageCommunity(cached, req.user)) {
        delete formatted.owner.email;
      }
      return res.status(200).json({ success: true, community: formatted });
    }

    const community = await getPopulatedCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const membership = await getMembership(community._id, req.user._id);
    const isMember = Boolean(getEffectiveMemberRole(membership));

    if (!canViewCommunity(community, req.user, membership)) {
      return res.status(403).json({
        success: false,
        message: "You do not have access to this community.",
      });
    }

    const countMap = await getMemberCounts([community._id]);
    const formatted = formatCommunity(community, {
      memberCount: countMap[String(community._id)] || 0,
      isMember,
      membershipRole: membership ? getEffectiveMemberRole(membership) : null,
    });

    // Owner email only for community managers / platform admins
    if (
      formatted.owner &&
      typeof formatted.owner === "object" &&
      !canManageCommunity(community, req.user)
    ) {
      delete formatted.owner.email;
    }

    return res.status(200).json({
      success: true,
      community: formatted,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const updateCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!canManageCommunity(community, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Only owners or admins can edit community settings.",
      });
    }

    const {
      name,
      description,
      rules,
      tags,
      coverImage,
      galleryImages,
      avatar,
      type,
      subchannels: subchannelsInput,
    } = req.body;
    const nextCover = coverImage !== undefined ? coverImage : avatar;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Community name cannot be empty.",
        });
      }
      community.name = name.trim();
    }
    if (description !== undefined) {
      community.description = description.trim();
    }
    if (rules !== undefined) {
      community.rules = rules.trim();
    }
    if (tags !== undefined) {
      community.tags = normalizeTags(tags);
    }

    if (
      await respondIfBanned(
        res,
        name !== undefined ? community.name : undefined,
        description !== undefined ? community.description : undefined,
        rules !== undefined ? community.rules : undefined,
        ...(tags !== undefined ? community.tags || [] : [])
      )
    ) {
      return;
    }
    if (nextCover !== undefined) {
      const prevCover = community.coverImage || "";
      const acceptedCover = acceptSignedImageValue(
        req.user._id,
        nextCover,
        prevCover
      );
      if (!acceptedCover.ok) {
        return res.status(400).json({
          success: false,
          message: acceptedCover.message,
        });
      }
      community.coverImage = acceptedCover.url;
      if (prevCover && prevCover !== acceptedCover.url) {
        await destroyManyFromS3([prevCover]);
      }
    }
    if (galleryImages !== undefined) {
      if (
        Array.isArray(galleryImages) &&
        galleryImages.length > MAX_GALLERY_IMAGES
      ) {
        return res.status(400).json({
          success: false,
          message: `You can add up to ${MAX_GALLERY_IMAGES} gallery images.`,
        });
      }
      const prevGallery = community.galleryImages || [];
      const acceptedGallery = acceptSignedImageList(
        req.user._id,
        galleryImages,
        prevGallery
      );
      if (!acceptedGallery.ok) {
        return res.status(400).json({
          success: false,
          message: acceptedGallery.message,
        });
      }
      const nextGallery = acceptedGallery.urls;
      const removed = prevGallery.filter((url) => !nextGallery.includes(url));
      community.galleryImages = nextGallery;
      if (removed.length) {
        await destroyManyFromS3(removed);
      }
    }
    const previousType = community.type;
    if (type !== undefined) {
      if (!COMMUNITY_TYPES.includes(type)) {
        return res.status(400).json({
          success: false,
          message: `Invalid community type. Allowed: ${COMMUNITY_TYPES.join(", ")}.`,
        });
      }
      community.type = type;
    }

    if (subchannelsInput !== undefined) {
      const channelName = String(community.channel || "").trim();
      if (!channelName) {
        return res.status(400).json({
          success: false,
          message: "Community must have a channel before setting subchannels.",
        });
      }

      const channelDoc = await Channel.findOne({
        nameNormalized: channelName.toLowerCase(),
      });
      if (!channelDoc) {
        return res.status(400).json({
          success: false,
          message: "Community channel was not found.",
        });
      }

      const resolved = await resolveChannelAndSubchannelNames(
        channelDoc._id,
        subchannelsInput
      );
      if (resolved.error) {
        return res.status(resolved.error.status).json({
          success: false,
          message: resolved.error.message,
        });
      }

      community.subchannels = resolved.subchannelNames;
    }

    await community.save();

    if (type !== undefined && type !== previousType) {
      await Post.updateMany(
        { community: community._id },
        {
          $set: {
            openFeed: OPEN_FEED_COMMUNITY_TYPES.includes(community.type),
          },
        }
      );
    }

    // Populate channel, subchannels, and owner after saving updates
    const updatedCommunity = await getPopulatedCommunity(community._id);
    const countMap = await getMemberCounts([community._id]);

    return res.status(200).json({
      success: true,
      message: "Community updated successfully.",
      community: formatCommunity(updatedCommunity, {
        memberCount: countMap[String(community._id)] || 0,
      }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const deleteCommunity = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!canManageCommunity(community, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Only owners or admins can delete a community.",
      });
    }

    const communityId = community._id;
    const mediaToRemove = [
      community.coverImage,
      ...(community.galleryImages || []),
    ].filter(Boolean);

    const posts = await Post.find({ community: communityId })
      .select("_id media")
      .lean();
    const postIds = posts.map((p) => p._id);
    const postMediaUrls = posts.flatMap((p) =>
      (p.media || []).map((m) => m.url).filter(Boolean)
    );

    const comments = postIds.length
      ? await Comment.find({ post: { $in: postIds } }).select("_id").lean()
      : [];
    const commentIds = comments.map((c) => c._id);

    const events = await LiveEvent.find({ community: communityId })
      .select("_id")
      .lean();
    const eventIds = events.map((e) => e._id);

    if (postIds.length || commentIds.length) {
      await Reaction.deleteMany({
        $or: [
          { targetType: "post", targetId: { $in: postIds } },
          { targetType: "comment", targetId: { $in: commentIds } },
        ],
      });
    }
    if (commentIds.length) {
      await Comment.deleteMany({ _id: { $in: commentIds } });
    }
    if (postIds.length) {
      await Reshare.deleteMany({ post: { $in: postIds } });
      await Post.deleteMany({ _id: { $in: postIds } });
      await Report.deleteMany({
        $or: [
          { targetType: "post", targetId: { $in: postIds } },
          { targetType: "comment", targetId: { $in: commentIds } },
        ],
      });
    }
    if (eventIds.length) {
      await LiveMessage.deleteMany({ event: { $in: eventIds } });
      await LiveEvent.deleteMany({ _id: { $in: eventIds } });
    }

    await CommunityInvite.deleteMany({ community: communityId });
    await CommunityJoinRequest.deleteMany({ community: communityId });
    await CommunityMember.deleteMany({ community: communityId });
    await Community.findByIdAndDelete(communityId);

    const allMedia = [...mediaToRemove, ...postMediaUrls];
    if (allMedia.length) {
      await destroyManyFromS3(allMedia);
    }

    return res.status(200).json({
      success: true,
      message: "Community deleted successfully.",
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const transferCommunityOwnership = async (req, res) => {
  try {
    const communityId =
      (await resolveDocumentId(Community, req.params.id)) || req.params.id;
    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!canManageCommunity(community, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Only the community owner can transfer ownership.",
      });
    }

    const newOwnerId = parseObjectIdInput(
      req.body?.newOwnerId || req.body?.userId
    );
    if (!newOwnerId) {
      return res.status(400).json({
        success: false,
        message: "newOwnerId is required.",
      });
    }

    if (String(newOwnerId) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You already own this community.",
      });
    }

    if (String(community.owner) === String(newOwnerId)) {
      return res.status(200).json({
        success: true,
        message: "Ownership already transferred.",
        community: formatCommunity(community),
      });
    }

    const targetMember = await CommunityMember.findOne({
      community: community._id,
      user: newOwnerId,
      status: "active",
    }).populate("user", "username name avatar");

    if (!targetMember) {
      return res.status(400).json({
        success: false,
        message:
          "New owner must be an active member of this community. Invite them first.",
      });
    }

    const previousOwnerId = community.owner;

    community.owner = newOwnerId;
    await community.save();

    targetMember.role = "owner";
    await targetMember.save();

    await CommunityMember.updateOne(
      {
        community: community._id,
        user: previousOwnerId,
        status: "active",
      },
      { $set: { role: "member" } }
    );

    const io = req.app.get("io");
    await notify({
      io,
      recipientId: newOwnerId,
      actor: req.user,
      type: "ownership_transferred",
      title: `${personName(req.user)} made you owner of ${community.name}`,
      body: "You are now the owner of this community.",
      community,
      entity: {
        kind: "community",
        _id: community._id,
        shortCode: community.shortCode || "",
        title: community.name || "",
      },
    });

    const populated = await getPopulatedCommunity(community._id);
    return res.status(200).json({
      success: true,
      message: "Ownership transferred.",
      community: formatCommunity(populated),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const getCommunityManage = async (req, res) => {
  try {
    const community = await getPopulatedCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!(await canModerateCommunity(community, req.user))) {
      return res.status(403).json({
        success: false,
        message: "You can only manage communities you moderate.",
      });
    }

    const viewerRole = await getActorCommunityRole(community._id, req.user);

    const [memberCount, pendingRequests] = await Promise.all([
      CommunityMember.countDocuments({
        community: community._id,
        status: "active",
      }),
      CommunityJoinRequest.find({
        community: community._id,
        status: "pending",
      })
        .populate("user", "username name email avatar")
        .sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      success: true,
      community: formatCommunity(community, { memberCount }),
      pendingRequests: pendingRequests.map(formatJoinRequest),
      viewerRole,
      metrics: {
        totalMembers: memberCount,
        engagementRate: 0,
        activeThreads: 0,
        tierLabel: "Elite",
        tierLevel: 1,
        growthSeries: placeholderGrowthSeries(),
        organicReach: 0,
        referralElite: 0,
      },
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listJoinRequests = async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!(await canModerateCommunity(community, req.user))) {
      return res.status(403).json({
        success: false,
        message: "You can only manage communities you moderate.",
      });
    }

    const status = req.query.status || "pending";
    const filter = { community: community._id };
    if (status !== "all") {
      filter.status = status;
    }

    const requests = await CommunityJoinRequest.find(filter)
      .populate("user", "username name email avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: requests.map(formatJoinRequest),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listJoinedCommunities = async (req, res) => {
  try {
    const hot = getHotSnapshot();
    if (Array.isArray(hot?.allCommunities)) {
      const access = hot.accessByUser.get(String(req.user._id));
      const joined = access?.joinedIdSet || new Set();
      const roles = access?.roleByCommunity || new Map();
      const rows = hot.allCommunities
        .filter((community) => joined.has(String(community._id)))
        .sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      return res.status(200).json({
        success: true,
        communities: rows.map((community) =>
          formatCommunity(community, {
            memberCount: community.memberCount || 0,
            membershipRole: roles.get(String(community._id)) || "member",
          })
        ),
      });
    }

    const memberships = await CommunityMember.find({
      user: req.user._id,
      status: "active",
    });

    const communityIds = memberships.map((m) => m.community);
    const communities = await Community.find({ _id: { $in: communityIds } })
      .populate(COMMUNITY_POPULATE_STDLIB)
      .sort({ createdAt: -1 });

    const roleMap = {};
    for (const m of memberships) {
      roleMap[String(m.community)] = m.getEffectiveRole
        ? m.getEffectiveRole()
        : m.role;
    }

    const countMap = await getMemberCounts(communities.map((c) => c._id));

    return res.status(200).json({
      success: true,
      communities: communities.map((community) =>
        formatCommunity(community, {
          memberCount: countMap[String(community._id)] || 0,
          membershipRole: roleMap[String(community._id)] || "member",
        })
      ),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listBrowsableCommunities = async (req, res) => {
  try {
    const filter = { type: { $in: ["public", "private_request"] } };
    const q = String(req.query.q || req.query.search || "").trim();
    const tag = String(req.query.tag || "").trim().toLowerCase();
    const sortBy = String(req.query.sortBy || "newest").trim().toLowerCase();
    const pageProvided = req.query.page !== undefined && req.query.page !== "";

    const { enabled, page, limit, skip } = parsePagination(req.query, {
      defaultLimit: pageProvided ? 10 : 48,
      maxLimit: 100,
    });

    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [{ name: regex }, { tags: regex }];
    }

    if (tag) {
      filter.tags = tag;
    }

    const hot = getHotSnapshot();
    const serveFromMemory =
      hot &&
      !q &&
      !tag &&
      sortBy === "members" &&
      !pageProvided &&
      limit <= 24;

    if (serveFromMemory) {
      const viewerKey = req.user?._id ? String(req.user._id) : "";
      const access = viewerKey ? hot.accessByUser.get(viewerKey) : null;
      const joined = access?.joinedIdSet || new Set();
      const pending = viewerKey
        ? hot.pendingByUser.get(viewerKey) || new Set()
        : new Set();
      const includeJoined =
        req.query.includeJoined === "1" || req.query.includeJoined === "true";
      let rows = hot.communities;
      if (viewerKey && !includeJoined) {
        rows = rows.filter((community) => !joined.has(String(community._id)));
      }
      const filteredShort =
        viewerKey &&
        !includeJoined &&
        rows.length < limit &&
        hot.communities.length >= 24;
      if (!filteredShort) {
        return res.status(200).json({
          success: true,
          communities: rows.slice(0, limit).map((community) =>
            formatCommunity(community, {
              memberCount: community.memberCount || 0,
              joinRequestPending: pending.has(String(community._id)),
              isMember: joined.has(String(community._id)),
            })
          ),
        });
      }
    }

    let memberIds = [];
    let pendingSet = new Set();

    if (req.user) {
      const includeJoined =
        req.query.includeJoined === "1" || req.query.includeJoined === "true";
      const [memberships, pending] = await Promise.all([
        CommunityMember.find({
          user: req.user._id,
          status: "active",
        })
          .select("community")
          .lean(),
        CommunityJoinRequest.find({
          user: req.user._id,
          status: "pending",
        })
          .select("community")
          .lean(),
      ]);

      memberIds = memberships.map((m) => m.community);
      if (memberIds.length && !includeJoined) {
        filter._id = { $nin: memberIds };
      }
      pendingSet = new Set(pending.map((p) => String(p.community)));
    }

    let communities = [];
    let total = null;
    let countMap = {};

    if (sortBy === "members") {
      const rankedQuery = findCommunitiesByMemberCount(filter, {
        skip: enabled ? skip : 0,
        limit,
      });
      const [ranked, counted] = await Promise.all([
        rankedQuery,
        enabled ? Community.countDocuments(filter) : Promise.resolve(null),
      ]);
      communities = ranked.communities;
      countMap = ranked.countMap;
      total = counted;
    } else {
      const sort = resolveSort(sortBy, COMMUNITY_SORT_MAP, { createdAt: -1 });

      let query = Community.find(filter)
        .populate(COMMUNITY_POPULATE_STDLIB)
        .sort(sort);

      if (enabled) {
        total = await Community.countDocuments(filter);
        query = query.skip(skip).limit(limit);
      } else {
        query = query.limit(limit);
      }

      communities = await query;
      countMap = await getMemberCounts(communities.map((c) => c._id));
    }
    const memberIdSet = new Set(memberIds.map((id) => String(id)));

    const payload = {
      success: true,
      communities: communities.map((community) =>
        formatCommunity(community, {
          memberCount: countMap[String(community._id)] || 0,
          joinRequestPending: req.user
            ? pendingSet.has(String(community._id))
            : false,
          isMember: req.user
            ? memberIdSet.has(String(community._id))
            : false,
        })
      ),
    };

    if (enabled) {
      payload.pagination = buildPaginationMeta({ page, limit, total });
    }

    return res.status(200).json(payload);
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const getBrowsableCommunity = async (req, res) => {
  try {
    const hot = getHotSnapshot();
    const cached = cachedCommunity(hot, req.params.id);
    if (cached) {
      const membership = req.user
        ? membershipFromCache(hot, req.user._id, cached._id)
        : null;
      if (
        !["public", "private_request"].includes(cached.type) &&
        !(cached.type === "private_invite" && membership)
      ) {
        return res.status(403).json({
          success: false,
          message: "This community is not publicly browsable.",
        });
      }
      const pending = req.user
        ? hot.pendingByUser.get(String(req.user._id)) || new Set()
        : new Set();
      const extras = { memberCount: cached.memberCount || 0 };
      if (req.user) {
        extras.isMember = Boolean(membership);
        extras.membershipRole = membership?.role || null;
        extras.joinRequestPending = pending.has(String(cached._id));
      }
      return res.status(200).json({
        success: true,
        community: formatCommunity(cached, extras),
      });
    }

    const community = await getPopulatedCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const membership = req.user
      ? await CommunityMember.findOne({
          community: community._id,
          user: req.user._id,
          status: "active",
        })
      : null;

    if (
      !["public", "private_request"].includes(community.type) &&
      !(community.type === "private_invite" && membership)
    ) {
      return res.status(403).json({
        success: false,
        message: "This community is not publicly browsable.",
      });
    }

    const countMap = await getMemberCounts([community._id]);
    const extras = {
      memberCount: countMap[String(community._id)] || 0,
    };

    if (req.user) {
      const pendingRequest = await CommunityJoinRequest.findOne({
        community: community._id,
        user: req.user._id,
        status: "pending",
      });

      extras.isMember = Boolean(membership);
      extras.membershipRole = membership?.role || null;
      extras.joinRequestPending = Boolean(pendingRequest);
    }

    return res.status(200).json({
      success: true,
      community: formatCommunity(community, extras),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

const cachedCommunity = (hot, param) => {
  const raw = String(param || "").trim();
  if (!raw || !Array.isArray(hot?.allCommunities)) return null;
  const code = raw.toLowerCase();
  return (
    hot.allCommunities.find(
      (row) => String(row._id) === raw || String(row.shortCode || "") === code
    ) || null
  );
};

const membershipFromCache = (hot, userId, communityId) => {
  const role = hot?.accessByUser
    ?.get(String(userId || ""))
    ?.roleByCommunity?.get(String(communityId));
  return role ? { status: "active", role } : null;
};

export const listDiscoverCommunities = async (req, res) => {
  try {
    const { enabled, page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 100,
    });
    const pageNum = enabled ? page : 1;
    const pageLimit = enabled ? limit : 20;
    const pageSkip = enabled ? skip : 0;
    const hot = getHotSnapshot();

    if (Array.isArray(hot?.allCommunities) && pageNum === 1 && pageLimit <= 40) {
      const viewerKey = String(req.user._id);
      const joined = hot.accessByUser.get(viewerKey)?.joinedIdSet || new Set();
      const pending = hot.pendingByUser.get(viewerKey) || new Set();
      const open = hot.allCommunities
        .filter(
          (community) =>
            ["public", "private_request"].includes(community.type) &&
            !joined.has(String(community._id))
        )
        .sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      const rows = open.slice(0, pageLimit);
      return res.status(200).json({
        success: true,
        communities: rows.map((community) =>
          formatCommunity(community, {
            memberCount: community.memberCount || 0,
            joinRequestPending: pending.has(String(community._id)),
          })
        ),
        pagination: buildPaginationMeta({
          page: pageNum,
          limit: pageLimit,
          total: open.length,
        }),
      });
    }

    const memberships = await CommunityMember.find({
      user: req.user._id,
      status: "active",
    }).select("community");

    const memberIds = memberships.map((m) => m.community);
    const filter = {
      _id: { $nin: memberIds },
      type: { $in: ["public", "private_request"] },
    };

    const [communities, total] = await Promise.all([
      Community.find(filter)
        .populate(COMMUNITY_POPULATE_STDLIB)
        .sort({ createdAt: -1 })
        .skip(pageSkip)
        .limit(pageLimit),
      Community.countDocuments(filter),
    ]);

    const pending = await CommunityJoinRequest.find({
      user: req.user._id,
      status: "pending",
      community: { $in: communities.map((c) => c._id) },
    }).select("community");

    const pendingSet = new Set(pending.map((p) => String(p.community)));
    const countMap = await getMemberCounts(communities.map((c) => c._id));

    return res.status(200).json({
      success: true,
      communities: communities.map((community) =>
        formatCommunity(community, {
          memberCount: countMap[String(community._id)] || 0,
          joinRequestPending: pendingSet.has(String(community._id)),
        })
      ),
      pagination: buildPaginationMeta({
        page: pageNum,
        limit: pageLimit,
        total,
      }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listMyJoinRequests = async (req, res) => {
  try {
    const requests = await CommunityJoinRequest.find({ user: req.user._id })
      .populate({
        path: "community",
        populate: COMMUNITY_POPULATE_STDLIB,
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests: requests.map((request) => {
        const community = request.community;
        return {
          id: request._id,
          status: request.status,
          message: request.message || "",
          createdAt: request.createdAt,
          updatedAt: request.updatedAt,
          community:
            community && typeof community === "object" && community._id
              ? formatCommunity(community)
              : { id: request.community },
        };
      }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const createJoinRequest = async (req, res) => {
  try {
    const community = await getPopulatedCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.type !== "private_request") {
      return res.status(400).json({
        success: false,
        message: "Join requests are only allowed for private-request communities.",
      });
    }

    const bannedMember = await getBannedMembership(community._id, req.user._id);
    if (bannedMember) {
      return res.status(403).json({
        success: false,
        message: "You are banned from this community.",
      });
    }

    const existingMember = await CommunityMember.findOne({
      community: community._id,
      user: req.user._id,
      status: "active",
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "You are already a member of this community.",
      });
    }

    const existingPending = await CommunityJoinRequest.findOne({
      community: community._id,
      user: req.user._id,
      status: "pending",
    });

    if (existingPending) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending join request for this community.",
      });
    }

    const joinRequest = await CommunityJoinRequest.create({
      community: community._id,
      user: req.user._id,
      message: String(req.body?.message || "").trim(),
      status: "pending",
    });

    await joinRequest.populate("user", "username name email avatar");

    const owner = community.owner;
    const ownerEmail = owner && typeof owner === "object" ? owner.email : null;
    const actionUrl = getManageCommunityIncomingUrl(community);
    const requesterName =
      req.user.name || req.user.username || joinRequest.user?.username || "A user";
    const ownerName =
      (owner && typeof owner === "object" && (owner.name || owner.username)) ||
      "there";

    try {
      await sendJoinRequestReceivedEmail({
        to: ownerEmail,
        ownerName,
        requesterName,
        communityName: community.name,
        actionUrl,
      });
    } catch (emailError) {
      await CommunityJoinRequest.deleteOne({ _id: joinRequest._id });
      return res.status(500).json({
        success: false,
        message:
          emailError.message ||
          "Failed to send join request email. Please try again.",
      });
    }

    const stewards = await getCommunityStewardIds(community._id);
    await notifyMany(stewards, {
      io: req.app.get("io"),
      actor: req.user,
      type: "join_request",
      title: `${personName(req.user)} requested to join ${community.name}`,
      body: joinRequest.message || "",
      entity: { kind: "join_request", id: joinRequest._id },
      community,
    });

    return res.status(201).json({
      success: true,
      message: "Join request submitted. Waiting for creator approval.",
      request: formatJoinRequest(joinRequest),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const joinPublicCommunity = async (req, res) => {
  try {
    const community = await getPopulatedCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (community.type !== "public") {
      return res.status(400).json({
        success: false,
        message: "Only public communities can be joined directly.",
      });
    }

    const bannedMember = await getBannedMembership(community._id, req.user._id);
    if (bannedMember) {
      return res.status(403).json({
        success: false,
        message: "You are banned from this community.",
      });
    }

    const existingMember = await CommunityMember.findOne({
      community: community._id,
      user: req.user._id,
      status: "active",
    });

    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: "You are already a member of this community.",
      });
    }

    await CommunityMember.create({
      community: community._id,
      user: req.user._id,
      role: "member",
      status: "active",
    });
    await adjustMemberCount(community._id, 1);

    return res.status(200).json({
      success: true,
      message: "Joined community successfully.",
      community: formatCommunity(community, {
        memberCount: (community.memberCount || 0) + 1,
      }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const leaveCommunity = async (req, res) => {
  try {
    const communityId =
      (await resolveDocumentId(Community, req.params.id)) || req.params.id;
    const community = await Community.findById(communityId);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const membership = await CommunityMember.findOne({
      community: community._id,
      user: req.user._id,
      status: "active",
    });

    if (!membership) {
      return res.status(400).json({
        success: false,
        message: "You are not a member of this community.",
      });
    }

    if (membership.role === "owner") {
      return res.status(400).json({
        success: false,
        message:
          "Owners cannot leave. Transfer ownership or delete the community first.",
      });
    }

    await CommunityMember.deleteOne({ _id: membership._id });
    await adjustMemberCount(community._id, -1);

    // Drop any leftover pending invites / join requests for a clean rejoin path
    await CommunityInvite.deleteMany({
      community: community._id,
      invitee: req.user._id,
      status: "pending",
    });
    await CommunityJoinRequest.deleteMany({
      community: community._id,
      user: req.user._id,
      status: "pending",
    });

    return res.status(200).json({
      success: true,
      message: "Left community.",
      community: formatCommunity(community, {
        memberCount: Math.max(0, (community.memberCount || 1) - 1),
      }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const lookupInviteUser = async (req, res) => {
  try {
    const community = await getPopulatedCommunity(req.params.id);
    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!(await canInviteToCommunity(community, req.user))) {
      return res.status(403).json({
        success: false,
        message: "Only owners and moderators can look up users to invite.",
      });
    }

    if (!["private_request", "private_invite"].includes(community.type)) {
      return res.status(400).json({
        success: false,
        message: "Invites are only allowed for private communities.",
      });
    }

    const query = String(req.query.username || req.query.q || "").trim();
    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Provide a username to look up.",
      });
    }
    if (query.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Type at least 3 characters.",
      });
    }

    const user = await User.findOne({
      username: new RegExp(`^${escapeRegex(query)}$`, "i"),
    }).select("username name avatar");

    return res.status(200).json({
      success: true,
      users: user
        ? [
            {
              id: user._id,
              username: user.username,
              name: user.name || "",
              avatar: user.avatar || "",
            },
          ]
        : [],
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const createCommunityInvite = async (req, res) => {
  try {
    const community = await getPopulatedCommunity(req.params.id);

    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    if (!["private_request", "private_invite"].includes(community.type)) {
      return res.status(400).json({
        success: false,
        message: "Invites are only allowed for private communities.",
      });
    }

    if (!(await canInviteToCommunity(community, req.user))) {
      return res.status(403).json({
        success: false,
        message: "Only owners and moderators can invite members.",
      });
    }

    const invitee = await resolveInviteeUser({
      userId: req.body?.userId,
      username: req.body?.username,
      email: req.body?.email,
      identifier: String(
        req.body?.identifier || req.body?.username || req.body?.email || ""
      ).trim(),
    });

    if (!invitee) {
      return res.status(404).json({
        success: false,
        message: "No user found with that username.",
      });
    }

    const eligibilityError = await assertInviteeEligible(
      community._id,
      invitee._id,
      req.user._id
    );
    if (eligibilityError) {
      return res.status(eligibilityError.status).json({
        success: false,
        message: eligibilityError.message,
      });
    }

    try {
      const invite = await createAndDeliverCommunityInvite({
        community,
        inviter: req.user,
        invitee,
        message: req.body?.message,
        io: req.app.get("io"),
        formatCommunity,
      });

      return res.status(201).json({
        success: true,
        message: "Invite sent.",
        invite,
      });
    } catch (emailError) {
      return res.status(500).json({
        success: false,
        message:
          emailError.message ||
          "Failed to send invite email. Please try again.",
      });
    }
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listMyInvites = async (req, res) => {
  try {
    const hot = getHotSnapshot();
    if (Array.isArray(hot?.invites)) {
      const viewerKey = String(req.user._id);
      const invites = hot.invites.filter(
        (invite) => String(invite.invitee?._id || invite.invitee) === viewerKey
      );
      return res.status(200).json({
        success: true,
        invites: invites.map(formatCommunityInvite),
      });
    }

    const invites = await CommunityInvite.find({ invitee: req.user._id })
      .populate("inviter", "username name email avatar")
      .populate("invitee", "username name email avatar")
      .populate({
        path: "community",
        populate: COMMUNITY_POPULATE_STDLIB,
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      invites: invites.map(formatCommunityInvite),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const acceptCommunityInvite = async (req, res) => {
  try {
    const invite = await CommunityInvite.findById(req.params.inviteId)
      .populate("inviter", "username name email avatar")
      .populate("invitee", "username name email avatar")
      .populate({
        path: "community",
        populate: COMMUNITY_POPULATE_STDLIB,
      });

    if (!invite) {
      return res.status(404).json({
        success: false,
        message: "Invite not found.",
      });
    }

    if (String(invite.invitee._id || invite.invitee) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only accept invites sent to you.",
      });
    }

    if (invite.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending invites can be accepted.",
      });
    }

    const communityId = invite.community._id || invite.community;
    const bannedMember = await getBannedMembership(communityId, req.user._id);
    if (bannedMember) {
      return res.status(403).json({
        success: false,
        message: "You are banned from this community.",
      });
    }

    const priorMembership = await CommunityMember.findOne({
      community: communityId,
      user: req.user._id,
    }).lean();
    const becameActive = priorMembership?.status !== "active";

    invite.status = "accepted";
    await invite.save();

    await CommunityMember.findOneAndUpdate(
      {
        community: communityId,
        user: req.user._id,
      },
      {
        community: communityId,
        user: req.user._id,
        role: "member",
        status: "active",
        bannedAt: null,
        bannedBy: null,
        moderatorExpiresAt: null,
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );
    if (becameActive) await adjustMemberCount(communityId, 1);

    const inviter = invite.inviter;
    const owner =
      invite.community &&
      typeof invite.community === "object" &&
      invite.community.owner;
    const recipientEmail =
      (inviter && typeof inviter === "object" && inviter.email) ||
      (owner && typeof owner === "object" && owner.email) ||
      null;
    const recipientName =
      (inviter && typeof inviter === "object" && (inviter.name || inviter.username)) ||
      (owner && typeof owner === "object" && (owner.name || owner.username)) ||
      "there";
    const inviteeName =
      req.user.name ||
      req.user.username ||
      (invite.invitee && typeof invite.invitee === "object"
        ? invite.invitee.name || invite.invitee.username
        : null) ||
      "A user";
    const communityName =
      invite.community && typeof invite.community === "object"
        ? invite.community.name
        : "your community";

    try {
      await sendCommunityInviteAcceptedEmail({
        to: recipientEmail,
        recipientName,
        inviteeName,
        communityName,
        actionUrl: getManageCommunityMembersUrl(invite.community),
      });
    } catch (emailError) {
      invite.status = "pending";
      await invite.save();

      if (!priorMembership) {
        await CommunityMember.deleteOne({
          community: communityId,
          user: req.user._id,
        });
      } else {
        await CommunityMember.findOneAndUpdate(
          { community: communityId, user: req.user._id },
          {
            role: priorMembership.role,
            status: priorMembership.status,
            bannedAt: priorMembership.bannedAt ?? null,
            bannedBy: priorMembership.bannedBy ?? null,
            moderatorExpiresAt: priorMembership.moderatorExpiresAt ?? null,
          }
        );
      }
      if (becameActive) await adjustMemberCount(communityId, -1);

      return res.status(500).json({
        success: false,
        message:
          emailError.message ||
          "Failed to send invite acceptance email. Please try again.",
      });
    }

    await notify({
      io: req.app.get("io"),
      recipientId: invite.inviter?._id || invite.inviter,
      actor: req.user,
      type: "invite_accepted",
      title: `${personName(req.user)} accepted your invite to ${communityName}`,
      entity: { kind: "invite", id: invite._id },
      community: invite.community,
    });

    return res.status(200).json({
      success: true,
      message: "Invite accepted. You are now a member.",
      invite: formatCommunityInvite(invite),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const declineCommunityInvite = async (req, res) => {
  try {
    const invite = await CommunityInvite.findById(req.params.inviteId)
      .populate("inviter", "username name email avatar")
      .populate("invitee", "username name email avatar")
      .populate({
        path: "community",
        populate: COMMUNITY_POPULATE_STDLIB,
      });

    if (!invite) {
      return res.status(404).json({
        success: false,
        message: "Invite not found.",
      });
    }

    if (String(invite.invitee._id || invite.invitee) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only decline invites sent to you.",
      });
    }

    if (invite.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending invites can be declined.",
      });
    }

    invite.status = "declined";
    await invite.save();

    const inviter = invite.inviter;
    const owner =
      invite.community &&
      typeof invite.community === "object" &&
      invite.community.owner;
    const recipientEmail =
      (inviter && typeof inviter === "object" && inviter.email) ||
      (owner && typeof owner === "object" && owner.email) ||
      null;
    const recipientName =
      (inviter && typeof inviter === "object" && (inviter.name || inviter.username)) ||
      (owner && typeof owner === "object" && (owner.name || owner.username)) ||
      "there";
    const inviteeName =
      req.user.name ||
      req.user.username ||
      (invite.invitee && typeof invite.invitee === "object"
        ? invite.invitee.name || invite.invitee.username
        : null) ||
      "A user";
    const communityName =
      invite.community && typeof invite.community === "object"
        ? invite.community.name
        : "your community";

    try {
      await sendCommunityInviteDeclinedEmail({
        to: recipientEmail,
        recipientName,
        inviteeName,
        communityName,
        actionUrl: getManageCommunityMembersUrl(invite.community),
      });
    } catch (emailError) {
      invite.status = "pending";
      await invite.save();

      return res.status(500).json({
        success: false,
        message:
          emailError.message ||
          "Failed to send invite decline email. Please try again.",
      });
    }

    await notify({
      io: req.app.get("io"),
      recipientId: invite.inviter?._id || invite.inviter,
      actor: req.user,
      type: "invite_declined",
      title: `${personName(req.user)} declined your invite to ${communityName}`,
      entity: { kind: "invite", id: invite._id },
      community: invite.community,
    });

    return res.status(200).json({
      success: true,
      message: "Invite declined.",
      invite: formatCommunityInvite(invite),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

/**
 * Maps the short code carried in a community URL back to its id. Access checks
 * stay on the endpoints that actually return community data.
 */
export const resolveCommunityCode = async (req, res) => {
  try {
    const id = await resolveDocumentId(Community, req.params.code);
    if (!id) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const community = await Community.findById(id).select("type owner").lean();
    if (!community) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    const membership = req.user
      ? await getMembership(community._id, req.user._id)
      : null;
    if (!canViewCommunity(community, req.user || null, membership)) {
      return res.status(404).json({
        success: false,
        message: "Community not found.",
      });
    }

    return res.status(200).json({ success: true, id });
  } catch (error) {
    return sendServerError(res, error);
  }
};