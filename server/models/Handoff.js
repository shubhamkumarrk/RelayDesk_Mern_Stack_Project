import mongoose from "mongoose";

const handoffSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  outgoingEmployee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  incomingEmployee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  completedWork: { type: String, required: true, trim: true, maxlength: 2000 },
  pendingWork: { type: String, required: true, trim: true, maxlength: 2000 },
  blockers: { type: String, trim: true, default: "", maxlength: 2000 },
  context: { type: String, trim: true, default: "", maxlength: 2000 },
  nextAction: { type: String, required: true, trim: true, maxlength: 1000 },
  deadline: { type: Date, required: true },
  status: { type: String, enum: ["Pending", "Acknowledged", "In Progress", "Completed", "Rejected"], default: "Pending" },
  rejectionReason: { type: String, default: "" },
  continuityScore: { type: Number, min: 0, max: 100, default: 0 },
  progressNote: { type: String, default: "" }
}, { timestamps: true });

handoffSchema.index({ incomingEmployee: 1, status: 1, deadline: 1 });
handoffSchema.index({ outgoingEmployee: 1, createdAt: -1 });
handoffSchema.index({ title: "text", description: "text" });
export default mongoose.model("Handoff", handoffSchema);
