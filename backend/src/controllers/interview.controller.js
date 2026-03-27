import Application from "../models/Application.js";
import Interview from "../models/Interview.js";
import { sendNotificationEmail } from "../services/notification.service.js";
import { createActivityLog } from "../services/activity-log.service.js";

export const scheduleInterview = async (req, res) => {
  const { applicationId, round, scheduledAt, mode, meetingLink, venue, notes } = req.body;
  if (!applicationId || !scheduledAt) {
    return res.status(400).json({ message: "applicationId and scheduledAt are required" });
  }

  const application = await Application.findById(applicationId).populate("jobId").populate("studentId", "name email");
  if (!application) return res.status(404).json({ message: "Application not found" });

  const interview = await Interview.create({
    applicationId: application._id,
    jobId: application.jobId._id,
    studentId: application.studentId,
    companyId: req.user._id,
    round: round || "Round 1",
    scheduledAt: new Date(scheduledAt),
    mode: mode || "online",
    meetingLink: meetingLink || "",
    venue: venue || "",
    notes: notes || "",
  });

  await sendNotificationEmail({
    to: application.studentId?.email,
    subject: `Interview Scheduled: ${application.jobId?.title || "Job"}`,
    text: `Hi ${application.studentId?.name || "Student"}, your interview (${round || "Round 1"}) is scheduled at ${
      new Date(scheduledAt).toLocaleString()
    }.`,
  });

  await createActivityLog({
    actorId: req.user._id,
    actorRole: req.user.role,
    action: "INTERVIEW_SCHEDULED",
    targetType: "Interview",
    targetId: interview._id,
    details: `${round || "Round 1"} scheduled for ${new Date(scheduledAt).toISOString()}`,
  });

  res.status(201).json({ interview });
};

export const listCompanyInterviews = async (req, res) => {
  const interviews = await Interview.find({ companyId: req.user._id })
    .populate("studentId", "name email")
    .populate("jobId", "title")
    .sort({ scheduledAt: 1 });
  res.json({ interviews });
};

export const listStudentInterviews = async (req, res) => {
  const interviews = await Interview.find({ studentId: req.user._id })
    .populate("companyId", "name email")
    .populate("jobId", "title")
    .sort({ scheduledAt: 1 });
  res.json({ interviews });
};
