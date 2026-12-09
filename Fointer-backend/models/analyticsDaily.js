import mongoose from "mongoose";
import { ANALYTICS_PLATFORMS } from "./analyticsEvent.js";

const analyticsDailySchema = new mongoose.Schema(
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
    path: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    pageviews: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

analyticsDailySchema.index({ day: 1, platform: 1, path: 1 }, { unique: true });
analyticsDailySchema.index({ day: 1, platform: 1 });

const AnalyticsDaily = mongoose.model("AnalyticsDaily", analyticsDailySchema);

export default AnalyticsDaily;
