import Job from "../models/Job.js";

export const createJob = async (req, res) => {
  const { title, description, skillsRequired, minCgpa, location } = req.body;
  if (!title || !description || !Array.isArray(skillsRequired) || !skillsRequired.length) {
    return res.status(400).json({ message: "Invalid job payload" });
  }

  const job = await Job.create({
    companyId: req.user._id,
    title,
    description,
    skillsRequired: skillsRequired.map((s) => s.toLowerCase()),
    minCgpa: minCgpa || 0,
    location: location || "Remote",
  });

  res.status(201).json({ job });
};

export const listJobs = async (_req, res) => {
  const jobs = await Job.find({ status: "open" }).populate("companyId", "name email");
  res.json({ jobs });
};

export const myJobs = async (req, res) => {
  const jobs = await Job.find({ companyId: req.user._id });
  res.json({ jobs });
};

export const recommendedJobs = async (req, res) => {
  const studentSkills = new Set((req.user.skills || []).map((s) => s.toLowerCase().trim()));
  const studentCgpa = req.user.cgpa || 0;

  const jobs = await Job.find({ status: "open" }).populate("companyId", "name email");
  const ranked = jobs
    .map((job) => {
      const required = job.skillsRequired.map((s) => s.toLowerCase().trim());
      const skillMatch = required.length
        ? (required.filter((s) => studentSkills.has(s)).length / required.length) * 100
        : 0;
      const cgpaEligible = studentCgpa >= (job.minCgpa || 0);
      const cgpaComponent = cgpaEligible ? 100 : Math.max(0, (studentCgpa / (job.minCgpa || 10)) * 100);
      const score = Math.round((0.75 * skillMatch + 0.25 * cgpaComponent) * 100) / 100;
      return { ...job.toObject(), recommendationScore: score, cgpaEligible };
    })
    .sort((a, b) => b.recommendationScore - a.recommendationScore);

  res.json({ jobs: ranked });
};

const skillSuggestions = {
  react: "Build 2 React projects and practice hooks/state management.",
  nodejs: "Create REST APIs with Express and learn middleware patterns.",
  express: "Practice routing, auth middleware, and API error handling.",
  mongodb: "Learn schema design, indexing, and aggregation basics.",
  python: "Solve scripting/NLP mini problems and basic DSA in Python.",
  java: "Practice OOP + collections and build a small backend app.",
  sql: "Practice joins, group by, and query optimization fundamentals.",
  "data structures": "Practice arrays, trees, graphs, and hashing patterns.",
};

export const jobSkillGap = async (req, res) => {
  const job = await Job.findById(req.params.jobId).populate("companyId", "name email");
  if (!job) return res.status(404).json({ message: "Job not found" });

  const studentSkills = new Set((req.user.skills || []).map((s) => s.toLowerCase().trim()));
  const requiredSkills = (job.skillsRequired || []).map((s) => s.toLowerCase().trim());
  const matchedSkills = requiredSkills.filter((s) => studentSkills.has(s));
  const missingSkills = requiredSkills.filter((s) => !studentSkills.has(s));
  const gapPercent = requiredSkills.length
    ? Math.round(((missingSkills.length / requiredSkills.length) * 100) * 100) / 100
    : 0;

  const recommendations = missingSkills.map((skill) => ({
    skill,
    suggestion: skillSuggestions[skill] || `Practice ${skill} with projects and interview questions.`,
  }));

  res.json({
    job,
    analysis: {
      matchedSkills,
      missingSkills,
      matchPercent: 100 - gapPercent,
      gapPercent,
      recommendations,
    },
  });
};
