import "./config/loadEnv.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dns from "dns";
import net from "net";
import http from "http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRoute from "./routes/authRoute.js";
import dashboardRoute from "./routes/dashboardRoute.js";
import communityRoute from "./routes/communityRoute.js";
import channelRoute from "./routes/channelRoute.js";
import postRoute from "./routes/postRoute.js";
import uploadRoute from "./routes/uploadRoute.js";
import mediaRoute from "./routes/mediaRoute.js";
import profileRoute from "./routes/profileRoute.js";
import liveEventRoute from "./routes/liveEventRoute.js";
import watchGroupRoute from "./routes/watchGroupRoute.js";
import reportRoute from "./routes/reportRoute.js";
import notificationRoute from "./routes/notificationRoute.js";
import searchRoute from "./routes/searchRoute.js";
import userRoute from "./routes/userRoute.js";
import marketplaceRoute from "./routes/marketplaceRoute.js";
import bookmarkRoute from "./routes/bookmarkRoute.js";
import conversationRoute from "./routes/conversationRoute.js";
import blockRoute from "./routes/blockRoute.js";
import analyticsRoute from "./routes/analyticsRoute.js";
import bannerRoute from "./routes/bannerRoute.js";
import broadcastRoute from "./routes/broadcastRoute.js";
import userSupportRoute from "./routes/userSupportRoute.js";
import feedbackRoute from "./routes/feedbackRoute.js";
import locationRoute from "./routes/locationRoute.js";
import referralRoute from "./routes/referralRoute.js";
import sponsorshipRoute from "./routes/sponsorshipRoute.js";
import subscriptionRoute from "./routes/subscriptionRoute.js";
import storeRoute from "./routes/storeRoute.js";
import freeListingRoute from "./routes/freeListingRoute.js";
import freeListingsRoute from "./routes/freeListingsRoute.js";
import webrtcRoute from "./routes/webrtcRoute.js";
import { handleFlutterwaveWebhook } from "./controllers/sponsorship.controller.js";
import { handleFlutterwaveSubscriptionWebhook } from "./controllers/subscription.controller.js";
import { initLiveSocket } from "./sockets/liveSocket.js";
import { startProfileReminderSchedule } from "./services/profileReminder.service.js";
import { initWatchGroupSocket } from "./sockets/watchGroupSocket.js";
import { initNotificationSocket } from "./sockets/notificationSocket.js";
import { initDirectMessageSocket } from "./sockets/directMessageSocket.js";
import { startHotReadCache } from "./utils/hotReadCache.js";
import { safeErrorMessage } from "./utils/safeError.js";
import { getAllowedOrigins } from "./utils/allowedOrigins.js";
import { csrfProtect } from "./middleware/csrf.middleware.js";
import { sharePostImage, sharePostPlayer, sharePostPreview, shareStorePreview } from "./controllers/sharePreview.controller.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

// EC2 (af-south-1) has no IPv6 route and Node's default 250ms per-address
// connect window is too short, so outbound calls to Google (Firebase OAuth/FCM)
// failed with ETIMEDOUT. Prefer IPv4 and give each attempt enough time.
dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamilyAttemptTimeout(
  Number(process.env.NET_FAMILY_ATTEMPT_TIMEOUT_MS) || 3000
);

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT;
const trustProxyRaw = String(process.env.TRUST_PROXY || "").trim().toLowerCase();
if (trustProxyRaw === "true" || trustProxyRaw === "1") {
  app.set("trust proxy", 1);
} else if (/^\d+$/.test(trustProxyRaw)) {
  app.set("trust proxy", Number(trustProxyRaw));
} else if (trustProxyRaw === "false" || trustProxyRaw === "0" || !trustProxyRaw) {
  app.set("trust proxy", false);
} else {
  // e.g. TRUST_PROXY=loopback, TRUST_PROXY=uniquelocal
  app.set("trust proxy", trustProxyRaw);
}

app.use(
  helmet({
    // API serves JSON; Cross-Origin isolation not required for this app.
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false,
  })
);

app.post(
  "/api/marketplace/sponsorships/webhook",
  express.raw({ type: "application/json", limit: "1mb" }),
  handleFlutterwaveWebhook
);
app.post(
  "/api/subscriptions/webhook/flutterwave",
  express.raw({ type: "application/json", limit: "1mb" }),
  handleFlutterwaveSubscriptionWebhook
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
app.use(cookieParser());

const allowedOrigins = getAllowedOrigins();

const corsOrigin = (origin, callback) => {
  // Non-browser clients (curl, server-to-server) may omit Origin.
  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }
  return callback(null, false);
};

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

app.use(csrfProtect);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
  pingInterval: 25_000,
  pingTimeout: 60_000,
  upgradeTimeout: 30_000,
  // Recover rooms/socket ids after a brief disconnect, but always re-run auth.
  connectionStateRecovery: {
    maxDisconnectionDuration: 2 * 60 * 1000,
    skipMiddlewares: false,
  },
});

app.set("io", io);
initLiveSocket(io);
initWatchGroupSocket(io);
initNotificationSocket(io);
initDirectMessageSocket(io);

app.use("/api/auth", authRoute);
app.use("/api", dashboardRoute);
app.use("/api", freeListingRoute);
app.use("/api", channelRoute);
app.use("/api/communities", communityRoute);
app.use("/api/posts", postRoute);
app.use("/api/uploads", uploadRoute);
app.use("/api/media", mediaRoute);
app.use("/api/profile", profileRoute);
app.use("/api/referrals", referralRoute);
app.use("/api/live-events", liveEventRoute);
app.use("/api/watch-groups", watchGroupRoute);
app.use("/api/reports", reportRoute);
app.use("/api/notifications", notificationRoute);
app.use("/api/search", searchRoute);
app.use("/api/users", userRoute);
app.use("/api/marketplace", sponsorshipRoute);
app.use("/api/marketplace", marketplaceRoute);
app.use("/api/free-listings", freeListingsRoute);
app.use("/api/stores", storeRoute);
app.use("/api", subscriptionRoute);
app.use("/api/bookmarks", bookmarkRoute);
app.use("/api/conversations", conversationRoute);
app.use("/api/blocks", blockRoute);
app.use("/api/analytics", analyticsRoute);
app.use("/api/webrtc", webrtcRoute);
app.use("/api/locations", locationRoute);
app.use("/api", bannerRoute);
app.use("/api", broadcastRoute);
app.use("/api", userSupportRoute);
app.use("/api", feedbackRoute);
app.get("/share/post/:segment/player", sharePostPlayer);
app.get("/share/post/:segment/image", sharePostImage);
app.get("/share/post/:segment", sharePostPreview);
app.get("/share/store/:slug", shareStorePreview);

// Multer / unexpected errors — never leak internals
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || err.statusCode || 500;
  const isClient =
    status >= 400 &&
    status < 500 &&
    typeof err.message === "string" &&
    err.message;
  return res.status(status >= 400 && status < 600 ? status : 500).json({
    success: false,
    message: isClient
      ? err.message
      : safeErrorMessage(err, "Something went wrong. Please try again."),
  });
});

connectDB()
  .then(() => startHotReadCache())
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      startProfileReminderSchedule();
    });
  });