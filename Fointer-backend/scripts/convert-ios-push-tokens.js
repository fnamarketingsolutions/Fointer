/**
 * One-off: convert stored raw APNs iOS tokens (64 hex chars) into FCM tokens.
 *
 * Run on the server: node scripts/convert-ios-push-tokens.js
 * Uses IOS_BUNDLE_ID (default com.fointerapp) and IOS_APNS_SANDBOX (default false).
 */
import "dotenv/config";
import dns from "dns";
import net from "net";
import mongoose from "mongoose";
import PushDevice from "../models/pushDevice.js";
import { convertApnsTokens, isRawApnsToken } from "../utils/push.js";

dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamilyAttemptTimeout(3000);
dns.setServers(["8.8.8.8", "8.8.4.4"]);

async function main() {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  await mongoose.connect(process.env.MONGO_URI);

  const devices = await PushDevice.find({ platform: "ios" }).lean();
  const raw = devices.filter((device) => isRawApnsToken(device.token));
  console.log(`iOS devices: ${devices.length}, raw APNs tokens: ${raw.length}`);

  const converted = await convertApnsTokens(raw.map((device) => device.token));
  let updated = 0;
  let failed = 0;
  for (const device of raw) {
    const fcmToken = converted.get(device.token);
    if (!fcmToken) {
      failed += 1;
      console.log(`FAIL ${String(device._id).slice(-6)} could not convert`);
      continue;
    }
    await PushDevice.updateOne({ _id: device._id }, { $set: { token: fcmToken } });
    updated += 1;
    console.log(`OK   ${String(device._id).slice(-6)} converted`);
  }
  console.log(`Done. converted=${updated} failed=${failed}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
