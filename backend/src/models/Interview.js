import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    round: { type: String, default: "Round 1" },
    scheduledAt: { type: Date, required: true },
    mode: { type: String, enum: ["online", "offline"], default: "online" },
    meetingLink: { type: String, default: "" },
    venue: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Interview", interviewSchema);
