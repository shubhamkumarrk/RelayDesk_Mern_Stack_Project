import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role, department: user.department });

function setToken(res, userId) {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.cookie("relaydesk_token", token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password, department } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ success: false, message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must contain at least 8 characters." });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ success: false, message: "An account with this email already exists." });
    const count = await User.countDocuments();
    const hashed = await bcrypt.hash(password, 12);
    // First account is the workspace admin. Public registration cannot request an admin role.
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashed, department: department || "Operations", role: count === 0 ? "admin" : "employee" });
    setToken(res, user._id);
    res.status(201).json({ success: true, user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: "Invalid email or password." });
    setToken(res, user._id);
    res.json({ success: true, user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function me(req, res) {
  res.json({ success: true, user: publicUser(req.user) });
}

export function logout(req, res) {
  res.clearCookie("relaydesk_token", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  res.json({ success: true, message: "Logged out successfully." });
}
