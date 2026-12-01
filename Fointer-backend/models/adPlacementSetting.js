import mongoose from "mongoose";
import {
  AD_PLACEMENT_IDS,
  DEFAULT_AD_PLACEMENTS,
} from "../utils/subscriptionEntitlement.js";

/**
 * Global advertising switches + AdSense slot map.
 * Custom image/video ads live in AdCampaign documents.
 */
const placementShape = AD_PLACEMENT_IDS.reduce((acc, id) => {
  acc[id] = { type: Boolean, default: DEFAULT_AD_PLACEMENTS[id] };
  return acc;
}, {});

const adPlacementSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "global",
    },
    webProvider: {
      type: String,
      enum: ["none", "google_adsense", "custom"],
      default: "google_adsense",
    },
    androidProvider: {
      type: String,
      enum: ["none", "google_admob", "custom"],
      default: "google_admob",
    },
    iosProvider: {
      type: String,
      enum: ["none", "google_admob", "custom"],
      default: "google_admob",
    },
    placements: placementShape,
    adsenseClientId: {
      type: String,
      default: "",
      trim: true,
      maxlength: 80,
    },
    adsenseSlots: {
      home_feed: { type: String, default: "", trim: true, maxlength: 80 },
      community_feed: { type: String, default: "", trim: true, maxlength: 80 },
      marketplace_browse: { type: String, default: "", trim: true, maxlength: 80 },
      feed_banner: { type: String, default: "", trim: true, maxlength: 80 },
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
  },
  { timestamps: true }
);

const AdPlacementSetting = mongoose.model(
  "AdPlacementSetting",
  adPlacementSettingSchema
);

export default AdPlacementSetting;
