import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ["admin", "employee"], default: "employee" },
  department: { type: String, trim: true, default: "Operations", maxlength: 80 }
}, { timestamps: true });

userSchema.index({ email: 1 }, { unique: true });
export default mongoose.model("User", userSchema);
