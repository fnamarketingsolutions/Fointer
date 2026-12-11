import express from "express";
import {
  getMyInviteLink,
  getMyReferrals,
  listAdminReferrals,
  assignAdminReferral,
} from "../controllers/referral.controller.js";
import {
  authorize,
  isAuthenticated,
  requireAdminTab,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/me", isAuthenticated, getMyReferrals);
router.get("/me/link", isAuthenticated, getMyInviteLink);

router.get(
  "/admin",
  isAuthenticated,
  authorize("admin"),
  requireAdminTab("referrals"),
  listAdminReferrals
);

router.post(
  "/admin/assign",
  isAuthenticated,
  authorize("admin"),
  requireAdminTab("referrals"),
  assignAdminReferral
);

export default router;
