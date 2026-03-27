import Application from "../models/Application.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import { env } from "../config/env.js";

export const shortlistForJob = async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) return res.status(404).json({ message: "Job not found" });

  const applications = await Application.find({ jobId: job._id }).populate("studentId");
  if (!applications.length) return res.json({ ranked: [] });

  const payload = {
    job: {
      title: job.title,
      description: job.description,
      skillsRequired: job.skillsRequired,
      minCgpa: job.minCgpa,
    },
    candidates: applications.map((app) => ({
      applicationId: app._id.toString(),
      studentId: app.studentId._id.toString(),
      name: app.studentId.name,
      cgpa: app.studentId.cgpa || 0,
      skills: app.studentId.skills || [],
      resumeText: app.studentId.resumeText || "",
    })),
  };

  const response = await fetch(`${env.AI_SERVICE_URL}/shortlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return res.status(502).json({ message: "AI service unavailable" });
  }

  const data = await response.json();

  for (const result of data.ranked) {
    await Application.findByIdAndUpdate(result.applicationId, {
      aiScore: result.score,
      status: result.score >= 70 ? "shortlisted" : "applied",
    });
  }

  const usersById = new Map((await User.find({ _id: { $in: data.ranked.map((r) => r.studentId) } })).map((u) => [u._id.toString(), u]));
  const ranked = data.ranked.map((r) => ({
    ...r,
    student: usersById.get(r.studentId),
  }));

  res.json({ ranked });
};
