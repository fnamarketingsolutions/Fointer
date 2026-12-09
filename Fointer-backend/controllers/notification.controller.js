import mongoose from "mongoose";
import Follow from "../models/follow.js";
import Notification, {
  ADMIN_NOTIFICATION_TYPES,
  SYSTEM_NOTIFICATION_TYPES,
} from "../models/notification.js";
import { formatNotification } from "../utils/notify.js";
import {
  adminCanReceiveNotificationType,
  allowedAdminNotificationTypes,
} from "../utils/adminAccess.js";
import {
  parsePagination,
  buildPaginationMeta,
} from "../utils/pagination.js";
import { sendServerError } from "../utils/safeError.js";

const isValidId = (value) => mongoose.Types.ObjectId.isValid(String(value || ""));
const isAdminRole = (user) => String(user?.role || "").toLowerCase() === "admin";

const recipientScope = (user) => {
  const query = { recipient: user._id };
  if (isAdminRole(user)) {
    const types = allowedAdminNotificationTypes(user, ADMIN_NOTIFICATION_TYPES);
    // Impossible match keeps list/unread empty when no tabs map to any type.
    query.type = { $in: types.length ? types : ["__none__"] };
  }
  return query;
};

const withFollowBackFlags = async (viewerId, notifications) => {
  const actorIds = [
    ...new Set(
      notifications
        .filter((item) => item.type === "follow" && item.actor?.id)
        .map((item) => String(item.actor.id))
    ),
  ];
  if (!actorIds.length) return notifications;

  const rows = await Follow.find({
    follower: viewerId,
    following: { $in: actorIds },
  })
    .select("following")
    .lean();
  const following = new Set(rows.map((row) => String(row.following)));

  return notifications.map((item) => {
    if (item.type !== "follow" || !item.actor?.id) return item;
    return {
      ...item,
      actor: {
        ...item.actor,
        isFollowing: following.has(String(item.actor.id)),
      },
    };
  });
};

const ownedNotification = async (id, userId) => {
  if (!isValidId(id)) return null;
  return Notification.findOne({
    _id: id,
    recipient: userId,
  });
};

export const listNotifications = async (req, res) => {
  try {
    const { page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 20,
      maxLimit: 50,
    });
    const filter = String(req.query.filter || "all").toLowerCase();
    const query = recipientScope(req.user);
    const allowedTypes = isAdminRole(req.user)
      ? allowedAdminNotificationTypes(req.user, ADMIN_NOTIFICATION_TYPES)
      : [];

    if (isAdminRole(req.user)) {
      if (filter === "unread") {
        query.readAt = null;
      } else if (filter === "reports") {
        query.type = allowedTypes.includes("content_report")
          ? "content_report"
          : "__none__";
      } else if (filter === "requests" || filter === "channel") {
        query.type = allowedTypes.includes("channel_request")
          ? "channel_request"
          : "__none__";
      } else if (filter === "warnings") {
        query.type = allowedTypes.includes("user_warning")
          ? "user_warning"
          : "__none__";
      } else if (filter === "usersupport" || filter === "user_support") {
        query.type = allowedTypes.includes("user_support")
          ? "user_support"
          : "__none__";
      } else if (filter === "feedback" || filter === "user_feedback") {
        query.type = allowedTypes.includes("user_feedback")
          ? "user_feedback"
          : "__none__";
      }
    } else if (filter === "unread") {
      query.readAt = null;
    } else if (filter === "mentions") {
      query.type = "mention";
    } else if (filter === "system") {
      query.type = { $in: SYSTEM_NOTIFICATION_TYPES };
    } else if (filter === "broadcast" || filter === "broadcasts") {
      query.type = "admin_broadcast";
    }

    const unreadQuery = {
      ...recipientScope(req.user),
      readAt: null,
    };

    const [items, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Notification.countDocuments(query),
      Notification.countDocuments(unreadQuery),
    ]);

    const notifications = await withFollowBackFlags(
      req.user._id,
      items.map(formatNotification)
    );

    return res.status(200).json({
      success: true,
      notifications,
      unreadCount,
      pagination: buildPaginationMeta({ page, limit, total }),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      ...recipientScope(req.user),
      readAt: null,
    });
    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notification = await ownedNotification(req.params.id, req.user._id);
    if (
      !notification ||
      (isAdminRole(req.user) &&
        !adminCanReceiveNotificationType(req.user, notification.type))
    ) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    if (!notification.readAt) {
      notification.readAt = new Date();
      await notification.save();
    }

    return res.status(200).json({
      success: true,
      notification: formatNotification(notification),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const markNotificationUnread = async (req, res) => {
  try {
    const notification = await ownedNotification(req.params.id, req.user._id);
    if (
      !notification ||
      (isAdminRole(req.user) &&
        !adminCanReceiveNotificationType(req.user, notification.type))
    ) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    notification.readAt = null;
    await notification.save();

    return res.status(200).json({
      success: true,
      notification: formatNotification(notification),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { ...recipientScope(req.user), readAt: null },
      { $set: { readAt: new Date() } }
    );

    return res.status(200).json({
      success: true,
      updated: result.modifiedCount || 0,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const notification = await ownedNotification(req.params.id, req.user._id);
    if (
      !notification ||
      (isAdminRole(req.user) &&
        !adminCanReceiveNotificationType(req.user, notification.type))
    ) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    const wasUnread = !notification.readAt;
    await notification.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Notification deleted.",
      wasUnread,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};
