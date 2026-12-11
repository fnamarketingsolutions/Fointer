import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getMessaging as getFirebaseMessaging } from "firebase-admin/messaging";
import PushDevice from "../models/pushDevice.js";
import { notificationPath } from "./notificationPath.js";
import { getPublicFrontendUrl } from "./publicAppUrls.js";

export const ANDROID_CHANNEL_ID =
  String(process.env.FCM_ANDROID_CHANNEL_ID || "fointer_default").trim() ||
  "fointer_default";
const MULTICAST_LIMIT = 500;

const readPrivateKey = () =>
  String(process.env.FIREBASE_PRIVATE_KEY || "")
    .trim()
    .replace(/^["']|["']$/g, "")
    .replace(/\\n/g, "\n");

const frontendOrigin = () => getPublicFrontendUrl();

export const getWebPushConfig = () => {
  const projectId = String(process.env.FIREBASE_PROJECT_ID || "").trim();
  const apiKey = String(process.env.FIREBASE_WEB_API_KEY || "").trim();
  const messagingSenderId = String(
    process.env.FIREBASE_MESSAGING_SENDER_ID || ""
  ).trim();
  const appId = String(process.env.FIREBASE_WEB_APP_ID || "").trim();
  const vapidKey = String(
    process.env.FIREBASE_WEB_VAPID_KEY || process.env.VAPID_PUBLIC_KEY || ""
  ).trim();
  const authDomain = String(
    process.env.FIREBASE_WEB_AUTH_DOMAIN ||
      (projectId ? `${projectId}.firebaseapp.com` : "")
  ).trim();

  if (!apiKey || !projectId || !messagingSenderId || !appId || !vapidKey) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    messagingSenderId,
    appId,
    vapidKey,
  };
};

export const isPushConfigured = () => {
  const projectId = String(process.env.FIREBASE_PROJECT_ID || "").trim();
  const clientEmail = String(process.env.FIREBASE_CLIENT_EMAIL || "").trim();
  return Boolean(projectId && clientEmail && readPrivateKey());
};

const getMessaging = () => {
  if (!isPushConfigured()) return null;
  try {
    if (!getApps().length) {
      initializeApp({
        credential: cert({
          projectId: String(process.env.FIREBASE_PROJECT_ID || "").trim(),
          clientEmail: String(process.env.FIREBASE_CLIENT_EMAIL || "").trim(),
          privateKey: readPrivateKey(),
        }),
      });
    }
    return getFirebaseMessaging();
  } catch (error) {
    console.error(
      "Firebase messaging init failed:",
      error?.message || error
    );
    return null;
  }
};

const absoluteUrl = (path) => {
  const origin = frontendOrigin();
  const next = String(path || "/notifications");
  const withSlash = next.startsWith("/") ? next : `/${next}`;
  return origin ? `${origin}${withSlash}` : withSlash;
};

const staleToken = (error) => {
  const code = String(error?.code || "");
  const message = String(error?.message || "").toLowerCase();
  if (
    code.includes("registration-token-not-registered") ||
    code.includes("invalid-registration-token")
  ) {
    return true;
  }
  // `invalid-argument` can also mean a bad payload, so only drop the token when
  // FCM says the token itself is malformed.
  return (
    code.includes("invalid-argument") &&
    message.includes("registration token")
  );
};

/** Raw Apple device tokens are 64 hex chars; FCM registration tokens are not. */
export const isRawApnsToken = (token) =>
  /^[a-f0-9]{64}$/i.test(String(token || "").trim());

const iosBundleId = () =>
  String(process.env.IOS_BUNDLE_ID || "com.fointerapp").trim();

const iosApnsSandbox = () =>
  String(process.env.IOS_APNS_SANDBOX || "false").trim().toLowerCase() === "true";

/**
 * Convert raw APNs device tokens into FCM registration tokens via Google's
 * IID batchImport API. Returns Map<apnsToken, fcmToken> for successful rows.
 */
export const convertApnsTokens = async (apnsTokens) => {
  const converted = new Map();
  const list = [...new Set((apnsTokens || []).map((t) => String(t || "").trim()))].filter(
    isRawApnsToken
  );
  if (!list.length || !getMessaging()) return converted;

  const accessToken = await getApps()[0].options.credential.getAccessToken();
  for (let offset = 0; offset < list.length; offset += 100) {
    const batch = list.slice(offset, offset + 100);
    const response = await fetch("https://iid.googleapis.com/iid/v1:batchImport", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken.access_token}`,
        access_token_auth: "true",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        application: iosBundleId(),
        sandbox: iosApnsSandbox(),
        apns_tokens: batch,
      }),
    });
    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`APNs token import failed (${response.status}): ${text.slice(0, 200)}`);
    }
    const data = await response.json();
    for (const row of data?.results || []) {
      if (row?.status === "OK" && row.registration_token && row.apns_token) {
        converted.set(String(row.apns_token), String(row.registration_token));
      }
    }
  }
  return converted;
};

/**
 * Admin diagnostic: can this server reach Google and mint an FCM access token?
 * Catches network (ETIMEDOUT) and credential problems without sending a push.
 */
export const checkPushHealth = async () => {
  const startedAt = Date.now();
  const result = {
    configured: isPushConfigured(),
    webConfigured: Boolean(getWebPushConfig()),
    credentialOk: false,
    error: null,
    latencyMs: null,
  };
  if (!result.configured) {
    result.error = "Firebase service account env vars are missing.";
    return result;
  }
  try {
    getMessaging();
    const app = getApps()[0];
    const token = await app.options.credential.getAccessToken();
    result.credentialOk = Boolean(token?.access_token);
  } catch (error) {
    result.error = String(error?.code || error?.message || error).slice(0, 300);
  }
  result.latencyMs = Date.now() - startedAt;
  return result;
};

const uniqueTokens = (devices) => [
  ...new Set(
    (devices || [])
      .map((device) => String(device.token || "").trim())
      .filter(Boolean)
  ),
];

/**
 * One FCM multicast covers web, Android, and iOS tokens together so they
 * receive the same notification in the same send.
 */
const dispatchPush = async (tokens, formatted) => {
  if (!formatted || !tokens?.length) return;

  const messaging = getMessaging();
  if (!messaging) return;

  const path = notificationPath(formatted);
  const url = absoluteUrl(path);
  const title = String(formatted.title || "Fointer").slice(0, 120);
  const body = String(formatted.body || "").slice(0, 240);
  const isCall = String(formatted.type || "") === "direct_call";
  const tag = isCall
    ? `call:${String(formatted.entity?.id || formatted.id || "fointer")}`
    : String(formatted.id || "fointer");
  const data = {
    notificationId: tag,
    type: String(formatted.type || ""),
    path,
    url,
    title,
    body,
    callAction: isCall ? "open" : "",
  };

  const callChannel =
    String(process.env.FCM_ANDROID_CALL_CHANNEL_ID || "").trim() ||
    ANDROID_CHANNEL_ID;

  for (let offset = 0; offset < tokens.length; offset += MULTICAST_LIMIT) {
    const batch = tokens.slice(offset, offset + MULTICAST_LIMIT);
    const result = await messaging.sendEachForMulticast({
      tokens: batch,
      notification: { title, body },
      data,
      webpush: {
        headers: {
          Urgency: "high",
          TTL: isCall ? "90" : "86400",
        },
        notification: {
          title,
          body,
          icon: "/favicon.svg",
          badge: "/favicon.svg",
          tag,
          renotify: true,
          requireInteraction: isCall,
          vibrate: isCall ? [400, 200, 400, 200, 400] : undefined,
          actions: isCall
            ? [
                { action: "accept", title: "Accept" },
                { action: "decline", title: "Decline" },
              ]
            : undefined,
          data: {
            path,
            url,
            type: String(formatted.type || ""),
            tag,
          },
        },
      },
      android: {
        priority: "high",
        collapseKey: tag,
        ttl: isCall ? 90 : undefined,
        notification: {
          channelId: isCall ? callChannel : ANDROID_CHANNEL_ID,
          tag,
          sound: "default",
          priority: "high",
          visibility: "public",
        },
      },
      apns: {
        headers: {
          "apns-priority": "10",
          "apns-push-type": "alert",
          ...(isCall ? { "apns-expiration": String(Math.floor(Date.now() / 1000) + 90) } : {}),
        },
        payload: {
          aps: {
            alert: { title, body },
            sound: "default",
            "thread-id": tag,
            ...(isCall ? { "interruption-level": "time-sensitive" } : {}),
          },
        },
      },
    });

    const dead = [];
    const failures = {};
    result.responses.forEach((response, index) => {
      if (response.success) return;
      if (staleToken(response.error)) {
        dead.push(batch[index]);
        return;
      }
      const code = String(response.error?.code || "unknown");
      failures[code] = (failures[code] || 0) + 1;
    });
    if (Object.keys(failures).length) {
      console.error("FCM push send failures:", {
        type: String(formatted.type || ""),
        failures,
      });
    }
    if (dead.length) {
      await PushDevice.deleteMany({ token: { $in: dead } });
    }
  }
};

export const pushNotificationToUser = async (recipientId, formatted) => {
  if (!recipientId || !formatted) return;

  const devices = await PushDevice.find({ user: recipientId })
    .select("token")
    .lean();
  await dispatchPush(uniqueTokens(devices), formatted);
};

/** Same payload to every device owned by the given users. */
export const pushNotificationToUsers = async (userIds, formatted) => {
  const ids = [...new Set((userIds || []).map((id) => String(id || "")).filter(Boolean))];
  if (!ids.length || !formatted) return;

  const devices = await PushDevice.find({ user: { $in: ids } })
    .select("token")
    .lean();
  await dispatchPush(uniqueTokens(devices), formatted);
};
