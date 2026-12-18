export const APP_STORE_URL =
  "https://apps.apple.com/us/app/fointer/id6833367386";
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.fointer.app";

/** iPhone, iPod, iPad, and iPadOS desktops that report as Mac. */
export const isAppleMobile = ({
  userAgent = "",
  platform = "",
  maxTouchPoints = 0,
} = {}) => {
  if (/iPhone|iPod|iPad/i.test(userAgent)) return true;
  return platform === "MacIntel" && Number(maxTouchPoints) > 1;
};

export const isAndroidMobile = ({ userAgent = "" } = {}) =>
  /Android/i.test(userAgent);

export const readDevice = () => {
  if (typeof navigator === "undefined") {
    return { userAgent: "", platform: "", maxTouchPoints: 0 };
  }
  return {
    userAgent: navigator.userAgent || "",
    platform: navigator.platform || "",
    maxTouchPoints: navigator.maxTouchPoints || 0,
  };
};

/**
 * Store URL for a phone. Android carries the invite code in the Play
 * install referrer so the app can read it after install.
 * Desktop returns an empty string.
 */
export const storeUrlForDevice = (device, referralCode = "") => {
  if (isAppleMobile(device)) return APP_STORE_URL;
  if (isAndroidMobile(device)) {
    const code = String(referralCode || "").trim();
    if (!code) return PLAY_STORE_URL;
    const referrer = encodeURIComponent(`ref=${code}`);
    return `${PLAY_STORE_URL}&referrer=${referrer}`;
  }
  return "";
};

export const storeUrlForCurrentDevice = (referralCode = "") =>
  storeUrlForDevice(readDevice(), referralCode);
