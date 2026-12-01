import mongoose from "mongoose";
import { AD_PLACEMENT_IDS } from "../utils/subscriptionEntitlement.js";

const creativeSchema = new mongoose.Schema(
  {
    mediaType: {
      type: String,
      enum: ["image", "video"],
      required: true,
    },
    mediaUrl: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048,
    },
    mediaPublicId: {
      type: String,
      default: "",
      trim: true,
      maxlength: 255,
    },
    clickUrl: {
      type: String,
      default: "",
      trim: true,
      maxlength: 2048,
    },
    altText: {
      type: String,
      default: "",
      trim: true,
      maxlength: 160,
    },
    weight: {
      type: Number,
      default: 1,
      min: 1,
      max: 1000,
    },
  },
  { _id: true }
);

const targetingSchema = new mongoose.Schema(
  {
    /** Empty array = all countries. */
    countries: { type: [String], default: [] },
    states: { type: [String], default: [] },
    cities: { type: [String], default: [] },
    zipCodes: { type: [String], default: [] },
    /** Empty = all age ranges. Values match User.ageRange enum. */
    ageRanges: { type: [String], default: [] },
    /** Empty = all genders. Values: Male | Female | Other */
    genders: { type: [String], default: [] },
  },
  { _id: false }
);

const adCampaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    status: {
      type: String,
      enum: ["active", "paused", "ended"],
      default: "paused",
      index: true,
    },
    placements: {
      type: [
        {
          type: String,
          enum: AD_PLACEMENT_IDS,
        },
      ],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: "Select at least one placement.",
      },
    },
    /** Higher priority wins when multiple campaigns match. */
    priority: {
      type: Number,
      default: 0,
      min: 0,
      max: 10000,
      index: true,
    },
    /** Used for weighted rotation among same-priority matches. */
    weight: {
      type: Number,
      default: 1,
      min: 1,
      max: 1000,
    },
    targeting: {
      type: targetingSchema,
      default: () => ({}),
    },
    creatives: {
      type: [creativeSchema],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length > 0;
        },
        message: "Add at least one creative.",
      },
    },
    startsAt: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

adCampaignSchema.index({ status: 1, priority: -1, updatedAt: -1 });
adCampaignSchema.index({ placements: 1, status: 1 });

const AdCampaign = mongoose.model("AdCampaign", adCampaignSchema);

export default AdCampaign;
