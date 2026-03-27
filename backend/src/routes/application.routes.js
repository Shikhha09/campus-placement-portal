import { Router } from "express";
import { applicantsByJob, applyJob, myApplications, updateApplicationStatus } from "../controllers/application.controller.js";
import { allowRoles, authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/", authenticate, allowRoles("student"), applyJob);
router.get("/mine", authenticate, allowRoles("student"), myApplications);
router.get("/job/:jobId", authenticate, allowRoles("company", "admin"), applicantsByJob);
router.patch("/:applicationId/status", authenticate, allowRoles("company", "admin"), updateApplicationStatus);

export default router;
