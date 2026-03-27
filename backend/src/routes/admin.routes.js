import { Router } from "express";
import {
  dashboardAnalytics,
  exportActivityLogsCsv,
  exportApplicationsCsv,
  listActivityLogs,
} from "../controllers/admin.controller.js";
import { allowRoles, authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/analytics", authenticate, allowRoles("admin"), dashboardAnalytics);
router.get("/activity-logs", authenticate, allowRoles("admin"), listActivityLogs);
router.get("/export/applications.csv", authenticate, allowRoles("admin"), exportApplicationsCsv);
router.get("/export/activity-logs.csv", authenticate, allowRoles("admin"), exportActivityLogsCsv);

export default router;
