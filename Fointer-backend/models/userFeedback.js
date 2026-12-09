import mongoose from "mongoose";

export const FEEDBACK_STATUSES = ["new", "reviewed", "archived"];
export const FEEDBACK_PLATFORMS = ["web", "android", "ios"];

const userFeedbackSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeedbackCategory",
      required: true,
      index: true,
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      index: true,
    },
    message: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    path: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    platform: {
      type: String,
      enum: FEEDBACK_PLATFORMS,
      default: "web",
      index: true,
    },
    status: {
      type: String,
      enum: FEEDBACK_STATUSES,
      default: "new",
      index: true,
    },
    adminNote: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2000,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

userFeedbackSchema.index({ status: 1, createdAt: -1 });
userFeedbackSchema.index({ createdAt: -1 });
userFeedbackSchema.index({ user: 1, createdAt: -1 });

const UserFeedback = mongoose.model("UserFeedback", userFeedbackSchema);

export default UserFeedback;
