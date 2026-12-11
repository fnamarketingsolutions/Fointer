import {
  ANALYTICS_PLATFORMS,
} from "../models/analyticsEvent.js";

const SENSITIVE_QUERY = /^(token|access_token|refresh_token|email|password|code|otp|auth|authorization)$/i;

export const utcDayKey = (date = new Date()) => {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
};

export const parseDayKey = (value) => {
  const raw = String(value || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw) {
    return null;
  }
  return raw;
};

export const normalizePlatform = (value) => {
  const platform = String(value || "")
    .toLowerCase()
    .trim();
  return ANALYTICS_PLATFORMS.includes(platform) ? platform : null;
};

export const sanitizeAnalyticsPath = (rawPath) => {
  let input = String(rawPath || "").trim();
  if (!input) return "/";

  try {
    if (/^https?:\/\//i.test(input)) {
      const url = new URL(input);
      input = `${url.pathname}${url.search || ""}`;
    }
  } catch {
    // keep raw string
  }

  const qIndex = input.indexOf("?");
  let pathname = qIndex >= 0 ? input.slice(0, qIndex) : input;
  const search = qIndex >= 0 ? input.slice(qIndex + 1) : "";

  pathname = pathname.replace(/\\/g, "/");
  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  pathname = pathname.replace(/\/{2,}/g, "/");
  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1);
  }
  pathname = pathname.slice(0, 180) || "/";

  if (!search) return pathname;

  const kept = [];
  for (const part of search.split("&")) {
    if (!part) continue;
    const eq = part.indexOf("=");
    const key = eq >= 0 ? part.slice(0, eq) : part;
    if (!key || SENSITIVE_QUERY.test(key)) continue;
    kept.push(part);
    if (kept.join("&").length > 40) break;
  }

  if (!kept.length) return pathname;
  const query = kept.join("&").slice(0, 40);
  return `${pathname}?${query}`.slice(0, 200);
};

export const sanitizeReferrer = (raw) => {
  const value = String(raw || "").trim();
  if (!value) return "";
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`.slice(0, 300);
  } catch {
    return value.slice(0, 300);
  }
};

export const normalizeSessionId = (value) => {
  const id = String(value || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "");
  if (id.length < 8 || id.length > 64) return null;
  return id;
};

export const listDayKeysInclusive = (fromDay, toDay) => {
  const start = parseDayKey(fromDay);
  const end = parseDayKey(toDay);
  if (!start || !end || start > end) return [];
  const days = [];
  let cursor = new Date(`${start}T00:00:00.000Z`);
  const last = new Date(`${end}T00:00:00.000Z`);
  while (cursor <= last) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
};
