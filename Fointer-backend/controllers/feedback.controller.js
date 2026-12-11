import mongoose from "mongoose";
import FeedbackCategory from "../models/feedbackCategory.js";
import UserFeedback, {
  FEEDBACK_PLATFORMS,
  FEEDBACK_STATUSES,
} from "../models/userFeedback.js";
import { sendServerError } from "../utils/safeError.js";
import { respondIfBanned } from "../utils/bannedKeywords.js";
import { notifyAdmins, personName, snippet } from "../utils/notify.js";
import { escapeRegex } from "../utils/validate.js";
import {
  buildPaginationMeta,
  parsePagination,
} from "../utils/pagination.js";

const MAX_NAME_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 1000;
const MAX_NOTE_LENGTH = 2000;
const MAX_PATH_LENGTH = 200;

const normalizeName = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ");

const sanitizePath = (value) => {
  let path = String(value || "").trim();
  if (!path) return "";
  try {
    if (/^https?:\/\//i.test(path)) {
      const url = new URL(path);
      path = `${url.pathname}${url.search || ""}`;
    }
  } catch {
    // keep raw
  }
  if (!path.startsWith("/")) path = `/${path}`;
  return path.slice(0, MAX_PATH_LENGTH);
};

const formatCategory = (category) => ({
  id: String(category._id),
  name: category.name || "",
  isActive: category.isActive !== false,
  displayOrder: category.displayOrder ?? 0,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

const formatFeedback = (row) => {
  const category = row.category;
  const user = row.user;
  const reviewedBy = row.reviewedBy;
  return {
    id: String(row._id),
    rating: row.rating,
    message: row.message || "",
    path: row.path || "",
    platform: row.platform || "web",
    status: row.status || "new",
    adminNote: row.adminNote || "",
    categoryName: row.categoryName || "",
    category:
      category && typeof category === "object" && category._id
        ? { id: String(category._id), name: category.name || row.categoryName }
        : {
            id: row.category ? String(row.category) : null,
            name: row.categoryName || "",
          },
    user:
      user && typeof user === "object" && user._id
        ? {
            id: String(user._id),
            username: user.username || "",
            name: user.name || "",
            email: user.email || "",
            avatar: user.avatar || "",
          }
        : row.user
          ? { id: String(row.user) }
          : null,
    reviewedBy:
      reviewedBy && typeof reviewedBy === "object" && reviewedBy._id
        ? {
            id: String(reviewedBy._id),
            username: reviewedBy.username || "",
            name: reviewedBy.name || "",
          }
        : null,
    reviewedAt: row.reviewedAt || null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
};

export const listPublicFeedbackCategories = async (_req, res) => {
  try {
    const categories = await FeedbackCategory.find({ isActive: true })
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    return res.status(200).json({
      success: true,
      categories: categories.map(formatCategory),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const submitFeedback = async (req, res) => {
  try {
    const categoryId = req.body?.categoryId;
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "A valid feedback category is required.",
      });
    }

    const rating = Number(req.body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be a whole number from 1 to 5.",
      });
    }

    const message = String(req.body?.message || "").trim();
    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
      });
    }

    if (message && (await respondIfBanned(res, message))) return;

    const category = await FeedbackCategory.findOne({
      _id: categoryId,
      isActive: true,
    }).lean();
    if (!category) {
      return res.status(400).json({
        success: false,
        message: "That feedback category is not available.",
      });
    }

    const platformRaw = String(req.body?.platform || "web")
      .toLowerCase()
      .trim();
    const platform = FEEDBACK_PLATFORMS.includes(platformRaw)
      ? platformRaw
      : "web";

    const feedback = await UserFeedback.create({
      category: category._id,
      categoryName: category.name,
      rating,
      message,
      user: req.user._id,
      path: sanitizePath(req.body?.path),
      platform,
      status: "new",
    });

    const io = req.app.get("io");
    await notifyAdmins({
      io,
      actor: req.user,
      type: "user_feedback",
      title: `New feedback from ${personName(req.user)}`,
      body: message
        ? snippet(message, 120)
        : `${rating}/5 · ${category.name}`,
      entity: {
        kind: "user_feedback",
        id: feedback._id,
        title: category.name,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Thanks for your feedback.",
      feedback: formatFeedback(feedback),
    });
  } catch (error) {
    return sendServerError(res, error, "Failed to submit feedback.");
  }
};

export const listAdminFeedbackCategories = async (_req, res) => {
  try {
    const categories = await FeedbackCategory.find()
      .sort({ displayOrder: 1, name: 1 })
      .lean();
    return res.status(200).json({
      success: true,
      categories: categories.map(formatCategory),
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const createAdminFeedbackCategory = async (req, res) => {
  try {
    const name = normalizeName(req.body?.name);
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }
    if (name.length > MAX_NAME_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Category name must be ${MAX_NAME_LENGTH} characters or fewer.`,
      });
    }

    let displayOrder = 0;
    if (req.body?.displayOrder != null && req.body.displayOrder !== "") {
      displayOrder = Number(req.body.displayOrder);
      if (!Number.isFinite(displayOrder)) {
        return res.status(400).json({
          success: false,
          message: "Display order must be a number.",
        });
      }
      displayOrder = Math.max(-9999, Math.min(9999, Math.floor(displayOrder)));
    }

    const category = await FeedbackCategory.create({
      name,
      isActive: req.body?.isActive == null ? true : Boolean(req.body.isActive),
      displayOrder,
    });

    return res.status(201).json({
      success: true,
      category: formatCategory(category),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }
    return sendServerError(res, error);
  }
};

export const updateAdminFeedbackCategory = async (req, res) => {
  try {
    const categoryId = req.params?.id;
    if (!mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({
        success: false,
        message: "A valid category is required.",
      });
    }

    const category = await FeedbackCategory.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    if (req.body?.name != null) {
      const name = normalizeName(req.body.name);
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "Category name is required.",
        });
      }
      if (name.length > MAX_NAME_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Category name must be ${MAX_NAME_LENGTH} characters or fewer.`,
        });
      }
      category.name = name;
    }

    if (req.body?.isActive != null) {
      category.isActive = Boolean(req.body.isActive);
    }

    if (req.body?.displayOrder != null && req.body.displayOrder !== "") {
      const displayOrder = Number(req.body.displayOrder);
      if (!Number.isFinite(displayOrder)) {
        return res.status(400).json({
          success: false,
          message: "Display order must be a number.",
        });
      }
      category.displayOrder = Math.max(
        -9999,
        Math.min(9999, Math.floor(displayOrder))
      );
    }

    await category.save();

    return res.status(200).json({
      success: true,
      category: formatCategory(category),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }
    return sendServerError(res, error);
  }
};

export const listAdminFeedback = async (req, res) => {
  try {
    const { enabled, page, limit, skip } = parsePagination(req.query, {
      defaultLimit: 30,
      maxLimit: 100,
    });

    const filter = {};
    const status = String(req.query.status || "")
      .trim()
      .toLowerCase();
    if (FEEDBACK_STATUSES.includes(status)) {
      filter.status = status;
    }

    const rating = Number(req.query.rating);
    if (Number.isInteger(rating) && rating >= 1 && rating <= 5) {
      filter.rating = rating;
    }

    const categoryId = req.query.categoryId;
    if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
      filter.category = categoryId;
    }

    const q = String(req.query.q || "").trim();
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { message: rx },
        { categoryName: rx },
        { adminNote: rx },
        { path: rx },
      ];
    }

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      matchedTotal,
      total,
      newCount,
      reviewedCount,
      archivedCount,
      thisWeek,
      avgRow,
      rows,
    ] = await Promise.all([
      UserFeedback.countDocuments(filter),
      UserFeedback.countDocuments({}),
      UserFeedback.countDocuments({ status: "new" }),
      UserFeedback.countDocuments({ status: "reviewed" }),
      UserFeedback.countDocuments({ status: "archived" }),
      UserFeedback.countDocuments({ createdAt: { $gte: weekAgo } }),
      UserFeedback.aggregate([
        { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
      ]),
      UserFeedback.find(filter)
        .sort({ createdAt: -1 })
        .skip(enabled ? skip : 0)
        .limit(enabled ? limit : 100)
        .populate("user", "username name email avatar")
        .populate("category", "name")
        .populate("reviewedBy", "username name")
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        total,
        new: newCount,
        reviewed: reviewedCount,
        archived: archivedCount,
        thisWeek,
        avgRating: avgRow[0]?.avg
          ? Math.round(avgRow[0].avg * 10) / 10
          : 0,
      },
      feedback: rows.map(formatFeedback),
      pagination: enabled
        ? buildPaginationMeta({ page, limit, total: matchedTotal })
        : undefined,
    });
  } catch (error) {
    return sendServerError(res, error, "Failed to load feedback.");
  }
};

export const updateAdminFeedback = async (req, res) => {
  try {
    const id = req.params?.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "A valid feedback id is required.",
      });
    }

    const feedback = await UserFeedback.findById(id);
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found.",
      });
    }

    if (req.body?.status != null) {
      const status = String(req.body.status).trim().toLowerCase();
      if (!FEEDBACK_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status.",
        });
      }
      feedback.status = status;
      if (status === "reviewed" || status === "archived") {
        feedback.reviewedAt = new Date();
        feedback.reviewedBy = req.user._id;
      }
      if (status === "new") {
        feedback.reviewedAt = null;
        feedback.reviewedBy = null;
      }
    }

    if (req.body?.adminNote != null) {
      const note = String(req.body.adminNote).trim();
      if (note.length > MAX_NOTE_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `Admin note must be ${MAX_NOTE_LENGTH} characters or fewer.`,
        });
      }
      feedback.adminNote = note;
    }

    await feedback.save();

    const populated = await UserFeedback.findById(feedback._id)
      .populate("user", "username name email avatar")
      .populate("category", "name")
      .populate("reviewedBy", "username name")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Feedback updated.",
      feedback: formatFeedback(populated),
    });
  } catch (error) {
    return sendServerError(res, error, "Failed to update feedback.");
  }
};
