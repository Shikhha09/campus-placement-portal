import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { env } from "../config/env.js";
import User from "../models/User.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";
import Interview from "../models/Interview.js";
import ActivityLog from "../models/ActivityLog.js";

const seed = async () => {
  await connectDB(env.MONGODB_URI);

  await Promise.all([
    ActivityLog.deleteMany({}),
    Interview.deleteMany({}),
    Application.deleteMany({}),
    Job.deleteMany({}),
    User.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("Password@123", 10);

  const [admin, company, studentA, studentB] = await User.create([
    {
      name: "Admin User",
      email: "admin@campus.local",
      passwordHash,
      role: "admin",
      approved: true,
    },
    {
      name: "TechNova Pvt Ltd",
      email: "hr@technova.com",
      passwordHash,
      role: "company",
      approved: true,
    },
    {
      name: "Aarav Sharma",
      email: "aarav@student.edu",
      passwordHash,
      role: "student",
      approved: true,
      cgpa: 8.6,
      skills: ["react", "nodejs", "mongodb", "sql"],
      resumeText: "Built full-stack web apps with React and Node.js.",
    },
    {
      name: "Meera Singh",
      email: "meera@student.edu",
      passwordHash,
      role: "student",
      approved: true,
      cgpa: 7.9,
      skills: ["python", "sql", "data structures"],
      resumeText: "Strong in Python, SQL, and data structures.",
    },
  ]);

  const [job1, job2] = await Job.create([
    {
      companyId: company._id,
      title: "Software Engineer Intern",
      description: "Work on MERN stack products.",
      skillsRequired: ["react", "nodejs", "mongodb"],
      minCgpa: 7.5,
      location: "Bangalore",
    },
    {
      companyId: company._id,
      title: "Data Analyst Intern",
      description: "Work on analytics dashboards and SQL.",
      skillsRequired: ["python", "sql", "data structures"],
      minCgpa: 7.0,
      location: "Remote",
    },
  ]);

  const [appA, appB] = await Application.create([
    {
      jobId: job1._id,
      studentId: studentA._id,
      status: "shortlisted",
      aiScore: 91,
    },
    {
      jobId: job2._id,
      studentId: studentB._id,
      status: "round1",
      aiScore: 84,
    },
  ]);

  await Interview.create({
    applicationId: appB._id,
    jobId: job2._id,
    studentId: studentB._id,
    companyId: company._id,
    round: "Round 1",
    scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    mode: "online",
    meetingLink: "https://meet.example.com/placement-round1",
    notes: "Technical + SQL questions",
  });

  await ActivityLog.create([
    {
      actorId: admin._id,
      actorRole: "admin",
      action: "USER_APPROVED",
      targetType: "User",
      targetId: company._id.toString(),
      details: `Approved ${company.email}`,
    },
    {
      actorId: studentA._id,
      actorRole: "student",
      action: "JOB_APPLIED",
      targetType: "Application",
      targetId: appA._id.toString(),
      details: `Applied to ${job1.title}`,
    },
  ]);

  console.log("Seed complete.");
  console.log("Admin login: admin@campus.local / Password@123");
  console.log("Company login: hr@technova.com / Password@123");
  console.log("Student A login: aarav@student.edu / Password@123");
  console.log("Student B login: meera@student.edu / Password@123");
};

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
