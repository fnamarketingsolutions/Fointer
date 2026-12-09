import User from "../models/user.js";
import Follow from "../models/follow.js";
import {
  formatFollowUser,
  getFollowCounts,
  getViewerFollowFlags,
  isFollowing,
} from "../utils/followHelpers.js";
import { isMessagingBlocked } from "./block.controller.js";
import { findUserByUsername } from "../utils/username.js";
import { notify, personName } from "../utils/notify.js";
import { sendServerError } from "../utils/safeError.js";
import {
  buildPaginationMeta,
  parsePagination,
  takePage,
} from "../utils/pagination.js";

const findActiveUserByUsername = async (username) =>
  findUserByUsername(username, {
    select:
      "username name avatar bio status hideFollowersList hideFollowingList",
  });

export const followUser = async (req, res) => {
  try {
    const target = await findActiveUserByUsername(req.params.username);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (String(target._id) === String(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself.",
      });
    }

    if (await isMessagingBlocked(req.user._id, target._id)) {
      return res.status(403).json({
        success: false,
        message: "You can’t follow this user while a block is active.",
      });
    }

    const existing = await Follow.findOne({
      follower: req.user._id,
      following: target._id,
    });

    if (existing) {
      const counts = await getFollowCounts(target._id);
      return res.status(200).json({
        success: true,
        message: "Already following.",
        following: true,
        followerCount: counts.followers,
        followingCount: counts.following,
      });
    }

    await Follow.create({
      follower: req.user._id,
      following: target._id,
    });

    const io = req.app.get("io");
    await notify({
      io,
      recipientId: target._id,
      actor: req.user,
      type: "follow",
      title: `${personName(req.user)} started following you`,
      entity: {
        kind: "user",
        _id: req.user._id,
        name: req.user.name,
        username: req.user.username,
      },
    });

    const counts = await getFollowCounts(target._id);

    return res.status(200).json({
      success: true,
      message: "Following.",
      following: true,
      followerCount: counts.followers,
      followingCount: counts.following,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(200).json({
        success: true,
        message: "Already following.",
        following: true,
      });
    }
    return sendServerError(res, error);
  }
};

export const unfollowUser = async (req, res) => {
  try {
    const target = await findActiveUserByUsername(req.params.username);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    await Follow.deleteOne({
      follower: req.user._id,
      following: target._id,
    });

    const counts = await getFollowCounts(target._id);

    return res.status(200).json({
      success: true,
      message: "Unfollowed.",
      following: false,
      followerCount: counts.followers,
      followingCount: counts.following,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

const listFollowRelations = async (req, res, field) => {
  try {
    const user = await findActiveUserByUsername(req.params.username);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const isOwner =
      req.user && String(req.user._id) === String(user._id);

    if (
      !isOwner &&
      req.user &&
      (await isMessagingBlocked(req.user._id, user._id))
    ) {
      return res.status(200).json({
        success: true,
        users: [],
        hidden: true,
        message: "This profile isn’t available.",
      });
    }

    const listHidden =
      field === "following"
        ? Boolean(user.hideFollowersList)
        : Boolean(user.hideFollowingList);

    if (listHidden && !isOwner) {
      return res.status(200).json({
        success: true,
        users: [],
        hidden: true,
        message:
          field === "following"
            ? "This user's followers list is hidden."
            : "This user's following list is hidden.",
      });
    }

    const { enabled, page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 100,
    });

    let query = Follow.find({ [field]: user._id })
      .sort({ createdAt: -1 })
      .populate(
        field === "following" ? "follower" : "following",
        "username name avatar bio status"
      )
      .lean();

    if (enabled) {
      query = query.skip(skip).limit(limit + 1);
    } else {
      query = query.limit(limit);
    }

    const found = await query;
    const { rows, hasMore } = enabled
      ? takePage(found, limit)
      : { rows: found, hasMore: false };

    const userField = field === "following" ? "follower" : "following";
    const activeUsers = rows
      .map((row) => row[userField])
      .filter((item) => item && item.status === "active");

    const { followingIds, followedByIds } = req.user
      ? await getViewerFollowFlags(
          req.user._id,
          activeUsers.map((item) => item._id)
        )
      : { followingIds: new Set(), followedByIds: new Set() };

    const users = activeUsers.map((item) => {
      const id = String(item._id);
      return formatFollowUser(item, {
        isFollowing: followingIds.has(id),
        isFollowedBy: followedByIds.has(id),
      });
    });

    const payload = {
      success: true,
      users,
    };

    if (enabled) {
      payload.pagination = buildPaginationMeta({ page, limit, hasMore });
    }

    return res.status(200).json(payload);
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const listFollowers = (req, res) =>
  listFollowRelations(req, res, "following");

export const listFollowing = (req, res) =>
  listFollowRelations(req, res, "follower");
