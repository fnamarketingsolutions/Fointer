import crypto from "crypto";
import User from "../models/user.js";
import { escapeRegex } from "./validate.js";

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;

/**
 * Standard handle: lowercase letters, numbers, underscore, and dots.
 * No spaces, no @, no capitals.
 */
export const sanitizeUsername = (value) =>
  String(value || "")
    .trim()
    .replace(/^@+/, "")
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, USERNAME_MAX_LENGTH);

export const usernameFormatError = (value) => {
  const trimmed = String(value || "")
    .trim()
    .replace(/^@+/, "");
  if (!trimmed) return "Username is required.";
  if (/\s/.test(trimmed)) {
    return "Username cannot contain spaces.";
  }
  if (/[A-Z]/.test(trimmed)) {
    return "Username must be lowercase.";
  }
  if (trimmed.length < USERNAME_MIN_LENGTH) {
    return `Username must be at least ${USERNAME_MIN_LENGTH} characters.`;
  }
  const username = sanitizeUsername(trimmed);
  if (!username || username !== trimmed.toLowerCase()) {
    return "Username can only use lowercase letters, numbers, underscores, and dots.";
  }
  if (!/^[a-z0-9]/.test(username)) {
    return "Username must start with a letter or number.";
  }
  return "";
};

export const normalizeUsername = (value) =>
  String(value || "")
    .trim()
    .replace(/^@+/, "");

export const isUsernameTaken = async (username, { excludeUserId } = {}) => {
  const clean = sanitizeUsername(username);
  if (!clean) return false;
  const query = {
    username: { $regex: `^${escapeRegex(clean)}$`, $options: "i" },
  };
  if (excludeUserId) query._id = { $ne: excludeUserId };
  const existing = await User.findOne(query).select("_id").lean();
  return Boolean(existing);
};

/** Case-insensitive lookup; also matches sanitized / legacy spaced handles. */
export const findUserByUsername = async (
  value,
  { select, status = "active", lean = false } = {}
) => {
  const raw = normalizeUsername(value);
  if (!raw) return null;

  const run = async (filter) => {
    let q = User.findOne(filter);
    if (select) q = q.select(select);
    if (lean) q = q.lean();
    return q;
  };

  const withStatus = (usernameFilter) => {
    const query = { username: usernameFilter };
    if (status) query.status = status;
    return query;
  };

  let user = await run(
    withStatus({ $regex: `^${escapeRegex(raw)}$`, $options: "i" })
  );
  if (user) return user;

  const clean = sanitizeUsername(raw);
  if (!clean) return null;

  if (clean.toLowerCase() !== raw.toLowerCase()) {
    user = await run(
      withStatus({ $regex: `^${escapeRegex(clean)}$`, $options: "i" })
    );
    if (user) return user;
  }

  // Legacy DB values like "mimi clara" when the URL is already "mimiclara".
  const loosePattern = clean
    .split("")
    .map((ch) => escapeRegex(ch))
    .join("[^a-z0-9]*");
  return run(withStatus({ $regex: `^${loosePattern}$`, $options: "i" }));
};

const candidateFromName = (name) => {
  const parts = String(name || "")
    .trim()
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .slice(0, 3);
  if (!parts.length) return "user";
  if (parts.length === 1) return parts[0].slice(0, USERNAME_MAX_LENGTH);
  return `${parts[0]}_${parts[1]}`.slice(0, USERNAME_MAX_LENGTH);
};

/** Up to a few free usernames based on the typed name / username. */
export const suggestUsernames = async ({
  username = "",
  name = "",
  limit = 3,
} = {}) => {
  const base =
    sanitizeUsername(username) ||
    sanitizeUsername(candidateFromName(name)) ||
    "user";
  const seeds = [
    base,
    base.replace(/\./g, "_"),
    base.replace(/_/g, ""),
    `${base}${crypto.randomInt(10, 99)}`,
    `${base}_${crypto.randomInt(1000, 10000)}`,
    `${base}${crypto.randomInt(100, 999)}`,
  ]
    .map((value) => sanitizeUsername(value))
    .filter((value) => value.length >= USERNAME_MIN_LENGTH && /^[a-z0-9]/.test(value));

  const uniqueSeeds = [...new Set(seeds)];
  const suggestions = [];
  for (const seed of uniqueSeeds) {
    if (suggestions.length >= limit) break;
    if (await isUsernameTaken(seed)) continue;
    suggestions.push(seed);
  }

  let guard = 0;
  while (suggestions.length < limit && guard < 12) {
    guard += 1;
    const next = sanitizeUsername(`${base}_${crypto.randomInt(1000, 100000)}`);
    if (next.length < USERNAME_MIN_LENGTH) continue;
    if (!/^[a-z0-9]/.test(next)) continue;
    if (suggestions.includes(next)) continue;
    if (await isUsernameTaken(next)) continue;
    suggestions.push(next);
  }

  return suggestions;
};
