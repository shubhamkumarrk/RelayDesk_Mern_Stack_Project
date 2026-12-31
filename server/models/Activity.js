import mongoose from "mongoose";

const activitySchema = new mongoose.Schema({
  handoff: { type: mongoose.Schema.Types.ObjectId, ref: "Handoff", required: true, index: true },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true },
  description: { type: String, required: true, maxlength: 500 }
}, { timestamps: { createdAt: true, updatedAt: false } });

export default mongoose.model("Activity", activitySchema);
