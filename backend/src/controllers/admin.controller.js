import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import ActivityLog from "../models/ActivityLog.js";

const csvEscape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
const toCsv = (headers, rows) => {
  const headerLine = headers.map(csvEscape).join(",");
  const rowLines = rows.map((row) => row.map(csvEscape).join(","));
  return [headerLine, ...rowLines].join("\n");
};

export const dashboardAnalytics = async (_req, res) => {
  const [students, companies, admins, openJobs, totalApplications, selected] = await Promise.all([
    User.countDocuments({ role: "student" }),
    User.countDocuments({ role: "company" }),
    User.countDocuments({ role: "admin" }),
    Job.countDocuments({ status: "open" }),
    Application.countDocuments({}),
    Application.countDocuments({ status: "selected" }),
  ]);

  res.json({
    analytics: {
      students,
      companies,
      admins,
      openJobs,
      totalApplications,
      selected,
      placementRate: totalApplications ? Math.round((selected / totalApplications) * 10000) / 100 : 0,
    },
  });
};

export const listActivityLogs = async (_req, res) => {
  const logs = await ActivityLog.find({})
    .populate("actorId", "name email role")
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ logs });
};

export const exportApplicationsCsv = async (_req, res) => {
  const applications = await Application.find({})
    .populate("studentId", "name email")
    .populate("jobId", "title")
    .sort({ createdAt: -1 });

  const headers = ["Application ID", "Student Name", "Student Email", "Job Title", "Status", "AI Score", "Created At"];
  const rows = applications.map((app) => [
    app._id,
    app.studentId?.name || "",
    app.studentId?.email || "",
    app.jobId?.title || "",
    app.status,
    app.aiScore,
    app.createdAt?.toISOString() || "",
  ]);

  const csv = toCsv(headers, rows);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="applications-report.csv"`);
  res.send(csv);
};

export const exportActivityLogsCsv = async (_req, res) => {
  const logs = await ActivityLog.find({})
    .populate("actorId", "name email")
    .sort({ createdAt: -1 })
    .limit(2000);

  const headers = ["Log ID", "Actor Name", "Actor Email", "Actor Role", "Action", "Target Type", "Target ID", "Details", "Created At"];
  const rows = logs.map((log) => [
    log._id,
    log.actorId?.name || "",
    log.actorId?.email || "",
    log.actorRole,
    log.action,
    log.targetType,
    log.targetId,
    log.details,
    log.createdAt?.toISOString() || "",
  ]);

  const csv = toCsv(headers, rows);
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="activity-logs-report.csv"`);
  res.send(csv);
};
