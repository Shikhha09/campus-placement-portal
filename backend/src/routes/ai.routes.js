import { Router } from "express";
import { shortlistForJob } from "../controllers/ai.controller.js";
import { allowRoles, authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/shortlist/:jobId", authenticate, allowRoles("company", "admin"), shortlistForJob);

export default router;
