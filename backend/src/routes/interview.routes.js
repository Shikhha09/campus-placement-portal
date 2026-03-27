import { Router } from "express";
import { listCompanyInterviews, listStudentInterviews, scheduleInterview } from "../controllers/interview.controller.js";
import { allowRoles, authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/", authenticate, allowRoles("company"), scheduleInterview);
router.get("/company", authenticate, allowRoles("company"), listCompanyInterviews);
router.get("/student", authenticate, allowRoles("student"), listStudentInterviews);

export default router;
