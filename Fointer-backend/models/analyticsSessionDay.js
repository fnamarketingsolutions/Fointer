import mongoose from "mongoose";
import { ANALYTICS_PLATFORMS } from "./analyticsEvent.js";

const analyticsSessionDaySchema = new mongoose.Schema(
  {
    day: {
      type: String,
      required: true,
    },
    platform: {
      type: String,
      enum: ANALYTICS_PLATFORMS,
      required: true,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    pageviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    activeMs: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

analyticsSessionDaySchema.index(
  { day: 1, platform: 1, sessionId: 1 },
  { unique: true }
);
analyticsSessionDaySchema.index({ day: 1, user: 1 });
analyticsSessionDaySchema.index({ day: 1, platform: 1 });

const AnalyticsSessionDay = mongoose.model(
  "AnalyticsSessionDay",
  analyticsSessionDaySchema
);

export default AnalyticsSessionDay;
