import express from "express";
import {
  getMyProfile,
  updateMyProfile,
  updateMyPassword,
  deleteMyAccount,
  getMyDeletionBlockers,
  remindMyProfileLater,
} from "../controllers/profile.controller.js";
import { isAuthenticated } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/me", isAuthenticated, getMyProfile);
router.get("/me/deletion-blockers", isAuthenticated, getMyDeletionBlockers);
router.post("/me/remind-later", isAuthenticated, remindMyProfileLater);
router.patch("/me", isAuthenticated, updateMyProfile);
router.delete("/me", isAuthenticated, deleteMyAccount);
router.patch("/password", isAuthenticated, updateMyPassword);

export default router;
