import mongoose from "mongoose";

export const ANALYTICS_PLATFORMS = ["web", "android", "ios"];
export const ANALYTICS_EVENT_TYPES = ["pageview", "heartbeat"];

const analyticsEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ANALYTICS_EVENT_TYPES,
      required: true,
      default: "pageview",
      index: true,
    },
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    platform: {
      type: String,
      enum: ANALYTICS_PLATFORMS,
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 64,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    referrer: {
      type: String,
      default: "",
      trim: true,
      maxlength: 300,
    },
    /** Active milliseconds for heartbeat events (capped client-side). */
    durationMs: {
      type: Number,
      default: 0,
      min: 0,
    },
    day: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

analyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
analyticsEventSchema.index({ day: 1, platform: 1, path: 1 });
analyticsEventSchema.index({ day: 1, user: 1, type: 1 });
analyticsEventSchema.index({ user: 1, createdAt: -1 });

const AnalyticsEvent = mongoose.model("AnalyticsEvent", analyticsEventSchema);

export default AnalyticsEvent;
