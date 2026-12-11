import PushDevice, { PUSH_PLATFORMS } from "../models/pushDevice.js";
import {
  ANDROID_CHANNEL_ID,
  getWebPushConfig,
  checkPushHealth,
  convertApnsTokens,
  isPushConfigured,
  isRawApnsToken,
} from "../utils/push.js";
import { sendServerError } from "../utils/safeError.js";

const cleanToken = (value) => String(value || "").trim();

const cleanDeviceId = (value) => String(value || "").trim().slice(0, 128);

export const getPushConfig = async (_req, res) => {
  const web = getWebPushConfig();
  const enabled = isPushConfigured() && Boolean(web);

  return res.status(200).json({
    success: true,
    enabled,
    platforms: PUSH_PLATFORMS,
    androidChannelId: ANDROID_CHANNEL_ID,
    web: web
      ? {
          apiKey: web.apiKey,
          authDomain: web.authDomain,
          projectId: web.projectId,
          messagingSenderId: web.messagingSenderId,
          appId: web.appId,
          vapidKey: web.vapidKey,
        }
      : null,
  });
};

export const registerPushDevice = async (req, res) => {
  try {
    let token = cleanToken(req.body?.token);
    const platform = String(req.body?.platform || "").trim().toLowerCase();
    const deviceId = cleanDeviceId(req.body?.deviceId);

    if (!token || token.length > 4096) {
      return res.status(400).json({
        success: false,
        message: "A device token is required.",
      });
    }
    if (!PUSH_PLATFORMS.includes(platform)) {
      return res.status(400).json({
        success: false,
        message: "Platform must be web, android, or ios.",
      });
    }

    // Older iOS builds send the raw APNs token, which FCM rejects. Swap it for
    // an FCM registration token so those users still receive pushes.
    if (platform === "ios" && isRawApnsToken(token)) {
      try {
        const converted = await convertApnsTokens([token]);
        const fcmToken = converted.get(token);
        if (!fcmToken) {
          console.error("iOS APNs token could not be converted to an FCM token.");
          return res.status(200).json({ success: true, platform, registered: false });
        }
        token = fcmToken;
      } catch (error) {
        console.error("iOS APNs token conversion failed:", error?.message || error);
        return res.status(200).json({ success: true, platform, registered: false });
      }
    }

    await PushDevice.findOneAndUpdate(
      { token },
      {
        $set: {
          user: req.user._id,
          token,
          platform,
          deviceId,
          lastSeenAt: new Date(),
        },
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    if (deviceId) {
      await PushDevice.deleteMany({
        user: req.user._id,
        platform,
        deviceId,
        token: { $ne: token },
      });
    }

    return res.status(200).json({
      success: true,
      platform,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const unregisterPushDevice = async (req, res) => {
  try {
    const token = cleanToken(req.body?.token);
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "A device token is required.",
      });
    }

    await PushDevice.deleteOne({
      token,
      user: req.user._id,
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    return sendServerError(res, error);
  }
};

/** Super-admin diagnostic: Firebase reachability + registered device counts. */
export const getPushHealth = async (_req, res) => {
  try {
    const [health, byPlatform, total] = await Promise.all([
      checkPushHealth(),
      PushDevice.aggregate([{ $group: { _id: "$platform", count: { $sum: 1 } } }]),
      PushDevice.countDocuments(),
    ]);
    const devices = { total };
    for (const row of byPlatform) devices[row._id || "unknown"] = row.count;
    return res.status(health.credentialOk ? 200 : 503).json({
      success: health.credentialOk,
      ...health,
      devices,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};
