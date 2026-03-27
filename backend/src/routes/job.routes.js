import { Router } from "express";
import { createJob, jobSkillGap, listJobs, myJobs, recommendedJobs } from "../controllers/job.controller.js";
import { allowRoles, authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticate, listJobs);
router.get("/mine", authenticate, allowRoles("company"), myJobs);
router.get("/recommended", authenticate, allowRoles("student"), recommendedJobs);
router.get("/:jobId/skill-gap", authenticate, allowRoles("student"), jobSkillGap);
router.post("/", authenticate, allowRoles("company"), createJob);

export default router;
