import express from "express";
import {
  listPublicFeedbackCategories,
  submitFeedback,
  listAdminFeedbackCategories,
  createAdminFeedbackCategory,
  updateAdminFeedbackCategory,
  listAdminFeedback,
  updateAdminFeedback,
} from "../controllers/feedback.controller.js";
import {
  isAuthenticated,
  authorize,
  requireAdminTab,
} from "../middleware/auth.middleware.js";
import { memberReportRateLimit } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

const adminGate = [
  isAuthenticated,
  authorize("admin"),
  requireAdminTab("feedback"),
];

router.get("/feedback/categories", isAuthenticated, listPublicFeedbackCategories);
router.post(
  "/feedback",
  isAuthenticated,
  memberReportRateLimit,
  submitFeedback
);

router.get("/admin/feedback/categories", ...adminGate, listAdminFeedbackCategories);
router.post("/admin/feedback/categories", ...adminGate, createAdminFeedbackCategory);
router.patch(
  "/admin/feedback/categories/:id",
  ...adminGate,
  updateAdminFeedbackCategory
);
router.get("/admin/feedback", ...adminGate, listAdminFeedback);
router.patch("/admin/feedback/:id", ...adminGate, updateAdminFeedback);

export default router;
