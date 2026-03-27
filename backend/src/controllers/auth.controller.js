import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import User from "../models/User.js";
import { env } from "../config/env.js";
import { createActivityLog } from "../services/activity-log.service.js";

const signToken = (id) => jwt.sign({ id }, env.JWT_SECRET, { expiresIn: "7d" });

export const register = async (req, res) => {
  const { name, email, password, role, cgpa, skills, resumeText } = req.body;
  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "User already exists" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    approved: role === "admin",
    cgpa,
    skills: skills || [],
    resumeText: resumeText || "",
  });

  res.status(201).json({
    message: "Registered successfully. Await admin approval.",
    user: { id: user._id, name: user.name, email: user.email, role: user.role, approved: user.approved },
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });
  if (!user.approved) return res.status(403).json({ message: "Account pending admin approval" });

  const token = signToken(user._id.toString());
  res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, approved: user.approved },
  });
};

export const me = async (req, res) => {
  res.json({ user: req.user });
};

export const pendingUsers = async (_req, res) => {
  const users = await User.find({ approved: false }).select("-passwordHash");
  res.json({ users });
};

export const approveUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { approved: true }, { new: true }).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "User not found" });

  await createActivityLog({
    actorId: req.user._id,
    actorRole: req.user.role,
    action: "USER_APPROVED",
    targetType: "User",
    targetId: user._id,
    details: `Approved ${user.email}`,
  });

  res.json({ message: "User approved", user });
};

export const updateStudentProfile = async (req, res) => {
  const { cgpa, skills, resumeText } = req.body;
  const update = {};
  if (cgpa !== undefined) update.cgpa = Number(cgpa);
  if (skills !== undefined) update.skills = Array.isArray(skills) ? skills : [];
  if (resumeText !== undefined) update.resumeText = String(resumeText);

  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select("-passwordHash");
  await createActivityLog({
    actorId: req.user._id,
    actorRole: req.user.role,
    action: "STUDENT_PROFILE_UPDATED",
    targetType: "User",
    targetId: user._id,
    details: "Student updated profile fields",
  });
  res.json({ message: "Profile updated", user });
};

const extractResumeText = async (file) => {
  const name = (file.originalname || "").toLowerCase();
  const mime = (file.mimetype || "").toLowerCase();

  if (mime.includes("text/plain") || name.endsWith(".txt")) {
    return file.buffer.toString("utf-8");
  }

  if (
    mime.includes("application/vnd.openxmlformats-officedocument.wordprocessingml.document") ||
    name.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value || "";
  }

  if (mime.includes("application/pdf") || name.endsWith(".pdf")) {
    const parser = new PDFParse({ data: file.buffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text || "";
  }

  throw new Error("Unsupported file format. Use PDF, DOCX, or TXT.");
};

export const uploadStudentResume = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Resume file is required" });

  let resumeText = "";
  try {
    resumeText = await extractResumeText(req.file);
  } catch (error) {
    return res.status(400).json({ message: error.message || "Could not parse resume file" });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { resumeText },
    { new: true }
  ).select("-passwordHash");

  await createActivityLog({
    actorId: req.user._id,
    actorRole: req.user.role,
    action: "RESUME_UPLOADED",
    targetType: "User",
    targetId: user._id,
    details: `Resume parsed (${resumeText.length} chars)`,
  });

  res.json({
    message: "Resume uploaded and parsed",
    resumePreview: resumeText.slice(0, 500),
    user,
  });
};
