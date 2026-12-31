import mongoose from "mongoose";
import Handoff from "../models/Handoff.js";
import User from "../models/User.js";
import Activity from "../models/Activity.js";
import { calculateContinuityScore, isOverdue } from "../utils/continuity.js";
import { recordActivity, notify } from "../services/activity.js";

const populate = query => query.populate("outgoingEmployee", "name email department").populate("incomingEmployee", "name email department");

function visibleFilter(user) {
  return user.role === "admin" ? {} : { $or: [{ outgoingEmployee: user._id }, { incomingEmployee: user._id }] };
}
function canView(h, user) {
  return user.role === "admin" || String(h.outgoingEmployee?._id || h.outgoingEmployee) === String(user._id) || String(h.incomingEmployee?._id || h.incomingEmployee) === String(user._id);
}
function canReceive(h, user) { return String(h.incomingEmployee?._id || h.incomingEmployee) === String(user._id); }

export async function createHandoff(req, res, next) {
  try {
    const required = ["title", "description", "category", "incomingEmployee", "completedWork", "pendingWork", "nextAction", "deadline"];
    const missing = required.filter(k => !String(req.body[k] ?? "").trim());
    if (missing.length) return res.status(400).json({ success: false, message: `Required fields missing: ${missing.join(", ")}` });
    if (!mongoose.isValidObjectId(req.body.incomingEmployee)) return res.status(400).json({ success: false, message: "Invalid incoming employee." });
    if (String(req.user._id) === String(req.body.incomingEmployee)) return res.status(400).json({ success: false, message: "You cannot assign a handoff to yourself." });
    const recipient = await User.findById(req.body.incomingEmployee);
    if (!recipient) return res.status(404).json({ success: false, message: "Incoming employee not found." });
    const deadline = new Date(req.body.deadline);
    if (Number.isNaN(deadline.getTime())) return res.status(400).json({ success: false, message: "Please provide a valid deadline." });
    const payload = { ...req.body, outgoingEmployee: req.user._id, deadline, status: "Pending" };
    const score = calculateContinuityScore(payload);
    const handoff = await Handoff.create({ ...payload, continuityScore: score.score });
    await recordActivity({ handoff, user: req.user, action: "created", description: "Handoff created and assigned." });
    await notify({ recipient: recipient._id, title: "New handoff assigned", message: `${req.user.name} assigned "${handoff.title}" to you.`, relatedHandoff: handoff._id });
    res.status(201).json({ success: true, handoff: await populate(Handoff.findById(handoff._id)) , continuity: score });
  } catch (error) { next(error); }
}

export async function listHandoffs(req, res, next) {
  try {
    const { status, priority, search, scope = "all", page = 1, limit = 10 } = req.query;
    const filter = visibleFilter(req.user);
    if (scope === "assigned") filter.incomingEmployee = req.user._id;
    if (scope === "created") filter.outgoingEmployee = req.user._id;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.$text = { $search: search };
    const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50);
    const currentPage = Math.max(Number(page) || 1, 1);
    const [handoffs, total] = await Promise.all([
      populate(Handoff.find(filter).sort({ createdAt: -1 }).skip((currentPage - 1) * safeLimit).limit(safeLimit)),
      Handoff.countDocuments(filter)
    ]);
    res.json({ success: true, handoffs, pagination: { page: currentPage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) } });
  } catch (error) { next(error); }
}

export async function getHandoff(req, res, next) {
  try {
    const handoff = await populate(Handoff.findById(req.params.id));
    if (!handoff) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (!canView(handoff, req.user)) return res.status(403).json({ success: false, message: "Access denied." });
    const continuity = calculateContinuityScore(handoff.toObject());
    res.json({ success: true, handoff, continuity, overdue: isOverdue(handoff) });
  } catch (error) { next(error); }
}

export async function updateHandoff(req, res, next) {
  try {
    const handoff = await Handoff.findById(req.params.id);
    if (!handoff) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (req.user.role !== "admin" && String(handoff.outgoingEmployee) !== String(req.user._id)) return res.status(403).json({ success: false, message: "Only the creator or an admin can edit this handoff." });
    if (handoff.status !== "Pending") return res.status(409).json({ success: false, message: "Only pending handoffs can be edited." });
    const allowed = ["title", "description", "category", "priority", "completedWork", "pendingWork", "blockers", "context", "nextAction", "deadline"];
    for (const key of allowed) if (req.body[key] !== undefined) handoff[key] = req.body[key];
    const score = calculateContinuityScore(handoff.toObject());
    handoff.continuityScore = score.score;
    await handoff.save();
    await recordActivity({ handoff, user: req.user, action: "updated", description: "Handoff details updated." });
    res.json({ success: true, handoff: await populate(Handoff.findById(handoff._id)), continuity: score });
  } catch (error) { next(error); }
}

export async function deleteHandoff(req, res, next) {
  try {
    const handoff = await Handoff.findById(req.params.id);
    if (!handoff) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (req.user.role !== "admin" && String(handoff.outgoingEmployee) !== String(req.user._id)) return res.status(403).json({ success: false, message: "Only the creator or an admin can delete this handoff." });
    if (handoff.status !== "Pending") return res.status(409).json({ success: false, message: "Only pending handoffs can be deleted." });
    await Promise.all([handoff.deleteOne(), Activity.deleteMany({ handoff: handoff._id })]);
    res.json({ success: true, message: "Handoff deleted." });
  } catch (error) { next(error); }
}

export async function acknowledge(req, res, next) {
  try {
    const h = await Handoff.findById(req.params.id);
    if (!h) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (!canReceive(h, req.user)) return res.status(403).json({ success: false, message: "Only the assigned employee can acknowledge this handoff." });
    if (h.status !== "Pending") return res.status(409).json({ success: false, message: "Only pending handoffs can be acknowledged." });
    h.status = "Acknowledged"; await h.save();
    await recordActivity({ handoff: h, user: req.user, action: "acknowledged", description: "Incoming employee acknowledged responsibility." });
    await notify({ recipient: h.outgoingEmployee, title: "Handoff acknowledged", message: `${req.user.name} acknowledged "${h.title}".`, relatedHandoff: h._id, type: "status" });
    res.json({ success: true, handoff: await populate(Handoff.findById(h._id)) });
  } catch (error) { next(error); }
}

export async function reject(req, res, next) {
  try {
    const reason = String(req.body.reason || "").trim();
    if (reason.length < 5) return res.status(400).json({ success: false, message: "Please provide a rejection reason of at least 5 characters." });
    const h = await Handoff.findById(req.params.id);
    if (!h) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (!canReceive(h, req.user)) return res.status(403).json({ success: false, message: "Only the assigned employee can reject this handoff." });
    if (h.status !== "Pending") return res.status(409).json({ success: false, message: "Only pending handoffs can be rejected." });
    h.status = "Rejected"; h.rejectionReason = reason; await h.save();
    await recordActivity({ handoff: h, user: req.user, action: "rejected", description: `Handoff rejected: ${reason}` });
    await notify({ recipient: h.outgoingEmployee, title: "Handoff rejected", message: `${req.user.name} rejected "${h.title}".`, relatedHandoff: h._id, type: "status" });
    res.json({ success: true, handoff: await populate(Handoff.findById(h._id)) });
  } catch (error) { next(error); }
}

export async function updateStatus(req, res, next) {
  try {
    const { status, progressNote = "" } = req.body;
    const transitions = { Acknowledged: ["In Progress"], "In Progress": ["Completed"] };
    const h = await Handoff.findById(req.params.id);
    if (!h) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (!canReceive(h, req.user)) return res.status(403).json({ success: false, message: "Only the assigned employee can update progress." });
    if (!transitions[h.status]?.includes(status)) return res.status(409).json({ success: false, message: `Invalid status transition from ${h.status} to ${status}.` });
    h.status = status;
    if (progressNote) h.progressNote = String(progressNote).slice(0, 1000);
    await h.save();
    await recordActivity({ handoff: h, user: req.user, action: "status_changed", description: `Status changed to ${status}${progressNote ? `: ${progressNote}` : "."}` });
    await notify({ recipient: h.outgoingEmployee, title: "Handoff status updated", message: `"${h.title}" is now ${status}.`, relatedHandoff: h._id, type: "status" });
    res.json({ success: true, handoff: await populate(Handoff.findById(h._id)) });
  } catch (error) { next(error); }
}

export async function activities(req, res, next) {
  try {
    const h = await Handoff.findById(req.params.id);
    if (!h) return res.status(404).json({ success: false, message: "Handoff not found." });
    if (!canView(h, req.user)) return res.status(403).json({ success: false, message: "Access denied." });
    const items = await Activity.find({ handoff: h._id }).populate("performedBy", "name role").sort({ createdAt: -1 });
    res.json({ success: true, activities: items });
  } catch (error) { next(error); }
}
