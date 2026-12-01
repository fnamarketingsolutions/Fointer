import AdPlacementSetting from "../../models/adPlacementSetting.js";
import {
  AD_PLACEMENT_IDS,
  DEFAULT_AD_PLACEMENTS,
  resolveEligibleAdPlacements,
} from "../../utils/subscriptionEntitlement.js";
import {
  countActiveCampaignsWithCreatives,
  listActiveCampaignsForServe,
  pickCreativeForPlacement,
} from "./adCampaignServe.js";
import { googlePlayConfigStatus } from "./googlePlayBilling.js";
import { appleConfigStatus } from "./appleBilling.js";
import { flutterwaveConfigStatus } from "./flutterwaveBilling.js";

const envAdsenseClient = () =>
  String(process.env.ADSENSE_CLIENT_ID || process.env.VITE_ADSENSE_CLIENT_ID || "").trim();

export const getAdPlacementSettings = async () => {
  let doc = await AdPlacementSetting.findOne({ key: "global" });
  if (!doc) {
    doc = await AdPlacementSetting.create({
      key: "global",
      webProvider: "google_adsense",
      androidProvider: "google_admob",
      iosProvider: "google_admob",
      placements: { ...DEFAULT_AD_PLACEMENTS },
      adsenseClientId: envAdsenseClient(),
    });
  }
  return doc;
};

export const updateAdPlacementSettings = async (patch = {}) => {
  const doc = await getAdPlacementSettings();
  if (patch.webProvider !== undefined) doc.webProvider = patch.webProvider;
  if (patch.androidProvider !== undefined) {
    doc.androidProvider = patch.androidProvider;
  }
  if (patch.iosProvider !== undefined) doc.iosProvider = patch.iosProvider;
  if (patch.notes !== undefined) doc.notes = String(patch.notes || "").slice(0, 1000);
  if (patch.adsenseClientId !== undefined) {
    doc.adsenseClientId = String(patch.adsenseClientId || "").trim().slice(0, 80);
  }
  if (patch.placements && typeof patch.placements === "object") {
    for (const id of AD_PLACEMENT_IDS) {
      if (typeof patch.placements[id] === "boolean") {
        doc.placements[id] = patch.placements[id];
      }
    }
  }
  if (patch.adsenseSlots && typeof patch.adsenseSlots === "object") {
    for (const id of AD_PLACEMENT_IDS) {
      if (patch.adsenseSlots[id] !== undefined) {
        doc.adsenseSlots[id] = String(patch.adsenseSlots[id] || "")
          .trim()
          .slice(0, 80);
      }
    }
  }
  await doc.save();
  return doc;
};

export const isWebAdProviderConfigured = async (settings) => {
  const provider = settings?.webProvider || "none";
  if (provider === "none") return false;
  if (provider === "google_adsense") {
    return Boolean(
      String(settings?.adsenseClientId || envAdsenseClient() || "").trim()
    );
  }
  if (provider === "custom") {
    return (await countActiveCampaignsWithCreatives()) > 0;
  }
  return false;
};

export const buildPublicAdsConfig = async ({
  settings,
  adFreeActive,
  viewer = null,
} = {}) => {
  const clientId = String(
    settings?.adsenseClientId || envAdsenseClient() || ""
  ).trim();
  const providerConfigured = await isWebAdProviderConfigured(settings);
  const provider = providerConfigured ? settings.webProvider : "none";

  const placements = resolveEligibleAdPlacements({
    adFreeActive,
    placementConfig: settings?.placements || DEFAULT_AD_PLACEMENTS,
    providerConfigured,
  });

  const slots = {};
  const publicCreatives = {};
  let campaigns = [];
  if (provider === "custom" && !adFreeActive) {
    campaigns = await listActiveCampaignsForServe();
  }

  for (const id of AD_PLACEMENT_IDS) {
    if (provider === "custom") {
      const picked = placements[id]
        ? pickCreativeForPlacement({
            placement: id,
            campaigns,
            viewer: viewer || {},
          })
        : null;
      const ready = Boolean(picked?.mediaUrl);
      placements[id] = ready;
      slots[id] = "";
      publicCreatives[id] = ready
        ? {
            mediaType: picked.mediaType,
            mediaUrl: picked.mediaUrl,
            clickUrl: picked.clickUrl,
            altText: picked.altText,
          }
        : null;
    } else {
      slots[id] = placements[id]
        ? String(settings?.adsenseSlots?.[id] || "").trim()
        : "";
      publicCreatives[id] = null;
    }
  }

  return {
    adFreeActive: Boolean(adFreeActive),
    provider,
    adsenseClientId:
      provider === "google_adsense" && providerConfigured && !adFreeActive
        ? clientId
        : "",
    placements,
    slots,
    creatives: publicCreatives,
    nonRemovableCategories: [
      "organic_posts",
      "community_content",
      "direct_messages",
      "sponsored_marketplace_listings",
      "fointer_first_party_banners",
    ],
  };
};

export const buildIntegrationStatus = async () => {
  const settings = await getAdPlacementSettings();
  const flw = flutterwaveConfigStatus();
  const play = googlePlayConfigStatus();
  const apple = appleConfigStatus();
  const activeCampaigns = await countActiveCampaignsWithCreatives();
  const adsConfigured = await isWebAdProviderConfigured(settings);

  return {
    billing: {
      web: {
        provider: "flutterwave",
        ...flw,
      },
      android: {
        provider: "google_play",
        ...play,
      },
      ios: {
        provider: "apple_app_store",
        ...apple,
      },
    },
    advertising: {
      webProvider: settings.webProvider,
      androidProvider: settings.androidProvider,
      iosProvider: settings.iosProvider,
      adsConfigured,
      adsenseClientIdSet: Boolean(
        String(settings.adsenseClientId || envAdsenseClient() || "").trim()
      ),
      activeCampaigns,
      placements: settings.placements,
      admobAppIdConfigured: Boolean(
        String(process.env.ADMOB_ANDROID_APP_ID || "").trim() ||
          String(process.env.ADMOB_IOS_APP_ID || "").trim()
      ),
    },
  };
};

export { AD_PLACEMENT_IDS };
