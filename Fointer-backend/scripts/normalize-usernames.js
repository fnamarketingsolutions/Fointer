import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/user.js";
import { sanitizeUsername, USERNAME_MIN_LENGTH } from "../utils/username.js";

/**
 * One-shot: convert legacy usernames (spaces / capitals) to standard handles.
 * Usage: node scripts/normalize-usernames.js
 */
function needsNormalize(username) {
  const current = String(username || "");
  const sanitized = sanitizeUsername(current);
  return !(
    sanitized &&
    sanitized === current &&
    sanitized.length >= USERNAME_MIN_LENGTH &&
    /^[a-z0-9]/.test(sanitized)
  );
}

async function allocateUsername(desired, excludeId) {
  let base = sanitizeUsername(desired);
  if (!base || base.length < USERNAME_MIN_LENGTH || !/^[a-z0-9]/.test(base)) {
    base = `user${String(excludeId).slice(-6)}`;
  }

  const taken = async (candidate) => {
    const existing = await User.findOne({
      username: { $regex: `^${candidate.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
      _id: { $ne: excludeId },
    })
      .select("_id")
      .lean();
    return Boolean(existing);
  };

  if (!(await taken(base))) return base;

  for (let i = 2; i < 10000; i += 1) {
    const candidate = `${base}_${i}`.slice(0, 30);
    if (!(await taken(candidate))) return candidate;
  }

  throw new Error(`Could not allocate username for ${desired}`);
}

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required");
  }
  await mongoose.connect(process.env.MONGO_URI);

  const users = await User.find({}).select("_id username").lean();
  let updated = 0;
  let skipped = 0;

  for (const user of users) {
    const current = String(user.username || "");
    if (!needsNormalize(current)) {
      skipped += 1;
      continue;
    }

    const next = await allocateUsername(current || "user", user._id);
    if (next === current) {
      skipped += 1;
      continue;
    }

    await User.updateOne({ _id: user._id }, { $set: { username: next } });
    updated += 1;
    console.log(`${current} -> ${next}`);
  }

  console.log(`Done. updated=${updated} skipped=${skipped} total=${users.length}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  process.exit(1);
});
