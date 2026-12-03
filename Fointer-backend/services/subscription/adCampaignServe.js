import AdCampaign from "../../models/adCampaign.js";
import { AD_PLACEMENT_IDS } from "../../utils/subscriptionEntitlement.js";

const AGE_RANGES = new Set([
  "13–17 years",
  "18–24 years",
  "25–34 years",
  "35–44 years",
  "45–54 years",
  "55–64 years",
  "65+ years",
]);

const GENDERS = new Set(["Male", "Female", "Other"]);

const sanitizeHttpUrl = (value, { max = 2048 } = {}) => {
  const raw = String(value || "").trim().slice(0, max);
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
};

const inferMediaType = (mediaType, mediaUrl) => {
  const explicit = String(mediaType || "").toLowerCase();
  if (explicit === "image" || explicit === "video") return explicit;
  const url = String(mediaUrl || "").toLowerCase();
  if (/\.(mp4|webm|mov|m4v|mkv)(\?|#|$)/i.test(url)) return "video";
  if (url) return "image";
  return "";
};

const normKey = (value) => String(value || "").trim().toLowerCase();

const cleanStringList = (values, { maxItems = 40, maxLen = 100 } = {}) => {
  if (!Array.isArray(values)) return [];
  const out = [];
  const seen = new Set();
  for (const raw of values) {
    const item = String(raw || "").trim().slice(0, maxLen);
    if (!item) continue;
    const key = item.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= maxItems) break;
  }
  return out;
};

/** Empty list = unrestricted. Non-empty requires viewer value in list. */
export const matchesTargetList = (list, viewerValue) => {
  if (!Array.isArray(list) || list.length === 0) return true;
  const value = normKey(viewerValue);
  if (!value) return false;
  return list.some((item) => normKey(item) === value);
};

export const matchesAgeRanges = (list, viewerAgeRange) => {
  if (!Array.isArray(list) || list.length === 0) return true;
  const value = String(viewerAgeRange || "").trim();
  if (!value) return false;
  return list.some((item) => String(item || "").trim() === value);
};

export const matchesGenders = (list, viewerGender) => {
  if (!Array.isArray(list) || list.length === 0) return true;
  const value = String(viewerGender || "").trim();
  if (!value) return false;
  return list.some((item) => String(item || "").trim() === value);
};

export const isCampaignInSchedule = (campaign, now = new Date()) => {
  const start = campaign?.startsAt ? new Date(campaign.startsAt) : null;
  const end = campaign?.endsAt ? new Date(campaign.endsAt) : null;
  if (start && !Number.isNaN(start.getTime()) && start.getTime() > now.getTime()) {
    return false;
  }
  if (end && !Number.isNaN(end.getTime()) && end.getTime() < now.getTime()) {
    return false;
  }
  return true;
};

export const campaignMatchesViewer = (campaign, viewer = {}) => {
  const targeting = campaign?.targeting || {};
  return (
    matchesTargetList(targeting.countries, viewer.country) &&
    matchesTargetList(targeting.states, viewer.state) &&
    matchesTargetList(targeting.cities, viewer.city) &&
    matchesTargetList(targeting.zipCodes, viewer.zipCode) &&
    matchesAgeRanges(targeting.ageRanges, viewer.ageRange) &&
    matchesGenders(targeting.genders, viewer.gender)
  );
};

export const weightedPick = (items, getWeight = (item) => item?.weight || 1) => {
  if (!Array.isArray(items) || !items.length) return null;
  let total = 0;
  const weights = items.map((item) => {
    const weight = Math.max(1, Number(getWeight(item)) || 1);
    total += weight;
    return weight;
  });
  let cursor = Math.random() * total;
  for (let i = 0; i < items.length; i += 1) {
    cursor -= weights[i];
    if (cursor <= 0) return items[i];
  }
  return items[items.length - 1];
};

export const normalizeCreativeInput = (value = {}) => {
  const mediaUrl = sanitizeHttpUrl(value.mediaUrl);
  const mediaType = inferMediaType(value.mediaType, mediaUrl);
  if (!mediaUrl || !mediaType) return null;
  return {
    mediaType,
    mediaUrl,
    mediaPublicId: String(value.mediaPublicId || "").trim().slice(0, 255),
    clickUrl: sanitizeHttpUrl(value.clickUrl),
    altText: String(value.altText || "").trim().slice(0, 160),
    weight: Math.min(1000, Math.max(1, Number(value.weight) || 1)),
  };
};

export const normalizeTargetingInput = (value = {}) => {
  const ageRanges = cleanStringList(value.ageRanges || [], { maxItems: 10 }).filter(
    (item) => AGE_RANGES.has(item)
  );
  const genders = cleanStringList(value.genders || [], { maxItems: 3 }).filter((item) =>
    GENDERS.has(item)
  );
  return {
    countries: cleanStringList(value.countries),
    states: cleanStringList(value.states),
    cities: cleanStringList(value.cities),
    zipCodes: cleanStringList(value.zipCodes, { maxLen: 20 }),
    ageRanges,
    genders,
  };
};

export const normalizePlacementsInput = (value) => {
  const list = Array.isArray(value) ? value : [];
  return [...new Set(list.map((item) => String(item || "").trim()))].filter((id) =>
    AD_PLACEMENT_IDS.includes(id)
  );
};

export const serializeCampaign = (doc) => {
  if (!doc) return null;
  const row = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: String(row._id),
    name: row.name || "",
    status: row.status || "paused",
    placements: Array.isArray(row.placements) ? row.placements : [],
    priority: Number(row.priority) || 0,
    weight: Number(row.weight) || 1,
    targeting: {
      countries: row.targeting?.countries || [],
      states: row.targeting?.states || [],
      cities: row.targeting?.cities || [],
      zipCodes: row.targeting?.zipCodes || [],
      ageRanges: row.targeting?.ageRanges || [],
      genders: row.targeting?.genders || [],
    },
    creatives: (row.creatives || []).map((creative) => ({
      id: creative._id ? String(creative._id) : undefined,
      mediaType: creative.mediaType,
      mediaUrl: creative.mediaUrl,
      mediaPublicId: creative.mediaPublicId || "",
      clickUrl: creative.clickUrl || "",
      altText: creative.altText || "",
      weight: Number(creative.weight) || 1,
    })),
    startsAt: row.startsAt || null,
    endsAt: row.endsAt || null,
    notes: row.notes || "",
    createdAt: row.createdAt || null,
    updatedAt: row.updatedAt || null,
  };
};

export const countActiveCampaignsWithCreatives = async () =>
  AdCampaign.countDocuments({
    status: "active",
    "creatives.0": { $exists: true },
  });

export const listActiveCampaignsForServe = async () => {
  const now = new Date();
  const rows = await AdCampaign.find({
    status: "active",
    "creatives.0": { $exists: true },
    $and: [
      {
        $or: [{ startsAt: null }, { startsAt: { $lte: now } }],
      },
      {
        $or: [{ endsAt: null }, { endsAt: { $gte: now } }],
      },
    ],
  })
    .sort({ priority: -1, updatedAt: -1 })
    .lean();
  return rows;
};

/** Pick one public creative for a placement given viewer profile. */
export const pickCreativeForPlacement = ({
  placement,
  campaigns = [],
  viewer = {},
  now = new Date(),
} = {}) => {
  const eligible = campaigns.filter((campaign) => {
    if (!isCampaignInSchedule(campaign, now)) return false;
    if (!Array.isArray(campaign.placements) || !campaign.placements.includes(placement)) {
      return false;
    }
    const creatives = (campaign.creatives || []).filter((item) =>
      Boolean(String(item?.mediaUrl || "").trim())
    );
    if (!creatives.length) return false;
    return campaignMatchesViewer(campaign, viewer);
  });

  if (!eligible.length) return null;

  const topPriority = Math.max(...eligible.map((row) => Number(row.priority) || 0));
  const top = eligible.filter((row) => (Number(row.priority) || 0) === topPriority);
  const campaign = weightedPick(top, (row) => row.weight);
  if (!campaign) return null;
  const creative = weightedPick(
    (campaign.creatives || []).filter((item) => Boolean(String(item?.mediaUrl || "").trim())),
    (item) => item.weight
  );
  if (!creative) return null;

  return {
    mediaType: creative.mediaType || inferMediaType("", creative.mediaUrl) || "image",
    mediaUrl: creative.mediaUrl,
    clickUrl: creative.clickUrl || "",
    altText: creative.altText || "",
    campaignId: campaign._id ? String(campaign._id) : null,
  };
};

export const buildCampaignPayload = (body = {}, { partial = false } = {}) => {
  const payload = {};

  if (!partial || body.name !== undefined) {
    payload.name = String(body.name || "").trim().slice(0, 120);
  }
  if (!partial || body.status !== undefined) {
    const status = String(body.status || "paused").toLowerCase();
    payload.status = ["active", "paused", "ended"].includes(status)
      ? status
      : "paused";
  }
  if (!partial || body.placements !== undefined) {
    payload.placements = normalizePlacementsInput(body.placements);
  }
  if (!partial || body.priority !== undefined) {
    payload.priority = Math.min(10000, Math.max(0, Number(body.priority) || 0));
  }
  if (!partial || body.weight !== undefined) {
    payload.weight = Math.min(1000, Math.max(1, Number(body.weight) || 1));
  }
  if (!partial || body.targeting !== undefined) {
    payload.targeting = normalizeTargetingInput(body.targeting || {});
  }
  if (!partial || body.creatives !== undefined) {
    const creatives = (Array.isArray(body.creatives) ? body.creatives : [])
      .map((item) => normalizeCreativeInput(item))
      .filter(Boolean);
    payload.creatives = creatives;
  }
  if (!partial || body.startsAt !== undefined) {
    payload.startsAt = body.startsAt ? new Date(body.startsAt) : null;
    if (payload.startsAt && Number.isNaN(payload.startsAt.getTime())) {
      payload.startsAt = null;
    }
  }
  if (!partial || body.endsAt !== undefined) {
    payload.endsAt = body.endsAt ? new Date(body.endsAt) : null;
    if (payload.endsAt && Number.isNaN(payload.endsAt.getTime())) {
      payload.endsAt = null;
    }
  }
  if (!partial || body.notes !== undefined) {
    payload.notes = String(body.notes || "").trim().slice(0, 1000);
  }

  return payload;
};

export const validateCampaignPayload = (payload, { partial = false } = {}) => {
  if (!partial || payload.name !== undefined) {
    if (!payload.name) return "Campaign name is required.";
  }
  if (!partial || payload.placements !== undefined) {
    if (!payload.placements?.length) return "Select at least one placement.";
  }
  if (!partial || payload.creatives !== undefined) {
    if (!payload.creatives?.length) {
      return "Add at least one image or video creative.";
    }
  }
  return "";
};
