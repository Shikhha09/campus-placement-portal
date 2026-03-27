import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { sendNotificationEmail } from "../services/notification.service.js";
import { createActivityLog } from "../services/activity-log.service.js";

export const applyJob = async (req, res) => {
  const job = await Job.findById(req.body.jobId);
  if (!job || job.status !== "open") return res.status(404).json({ message: "Job not found or closed" });

  if ((req.user.cgpa || 0) < job.minCgpa) {
    return res.status(400).json({ message: "Not eligible for this job (CGPA criteria)" });
  }

  const app = await Application.create({ jobId: job._id, studentId: req.user._id });
  await createActivityLog({
    actorId: req.user._id,
    actorRole: req.user.role,
    action: "JOB_APPLIED",
    targetType: "Application",
    targetId: app._id,
    details: `Applied to ${job.title}`,
  });
  res.status(201).json({ application: app });
};

export const myApplications = async (req, res) => {
  const applications = await Application.find({ studentId: req.user._id }).populate("jobId");
  res.json({ applications });
};

export const applicantsByJob = async (req, res) => {
  const applications = await Application.find({ jobId: req.params.jobId }).populate("studentId", "name email cgpa skills");
  res.json({ applications });
};

export const updateApplicationStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ["applied", "shortlisted", "round1", "round2", "selected", "rejected"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const app = await Application.findByIdAndUpdate(req.params.applicationId, { status }, { new: true }).populate(
    "studentId",
    "name email"
  ).populate("jobId", "title");
  if (!app) return res.status(404).json({ message: "Application not found" });

  await sendNotificationEmail({
    to: app.studentId?.email,
    subject: `Application Status Updated: ${app.jobId?.title || "Job"}`,
    text: `Hi ${app.studentId?.name || "Student"}, your application status is now "${status}" for ${
      app.jobId?.title || "the job"
    }.`,
  });

  await createActivityLog({
    actorId: req.user._id,
    actorRole: req.user.role,
    action: "APPLICATION_STATUS_UPDATED",
    targetType: "Application",
    targetId: app._id,
    details: `Status changed to ${status}`,
  });

  res.json({ application: app });
};
