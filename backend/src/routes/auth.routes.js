import { Router } from "express";
import {
  approveUser,
  login,
  me,
  pendingUsers,
  register,
  updateStudentProfile,
  uploadStudentResume,
} from "../controllers/auth.controller.js";
import { allowRoles, authenticate } from "../middleware/auth.js";
import { resumeUpload } from "../middleware/upload.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, me);
router.get("/pending", authenticate, allowRoles("admin"), pendingUsers);
router.patch("/approve/:id", authenticate, allowRoles("admin"), approveUser);
router.patch("/student-profile", authenticate, allowRoles("student"), updateStudentProfile);
router.patch("/student-resume", authenticate, allowRoles("student"), resumeUpload.single("resume"), uploadStudentResume);

export default router;
