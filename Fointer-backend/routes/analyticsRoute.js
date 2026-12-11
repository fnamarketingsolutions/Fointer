import express from "express";
import { collectAnalytics } from "../controllers/analytics.controller.js";
import { optionalAuthenticate } from "../middleware/auth.middleware.js";
import { analyticsCollectRateLimit } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.post(
  "/collect",
  analyticsCollectRateLimit,
  optionalAuthenticate,
  collectAnalytics
);

export default router;
