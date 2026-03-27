import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["student", "company", "admin"], required: true },
    approved: { type: Boolean, default: false },
    cgpa: { type: Number, min: 0, max: 10 },
    skills: [{ type: String }],
    resumeText: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
