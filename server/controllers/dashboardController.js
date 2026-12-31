import Handoff from "../models/Handoff.js";
import Activity from "../models/Activity.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import { isOverdue } from "../utils/continuity.js";

function filterFor(user) {
  return user.role === "admin" ? {} : { $or: [{ outgoingEmployee: user._id }, { incomingEmployee: user._id }] };
}

export async function summary(req, res, next) {
  try {
    const filter = filterFor(req.user);
    const [all, recent, users, unread] = await Promise.all([
      Handoff.find(filter).select("status deadline continuityScore priority"),
      Activity.find(req.user.role === "admin" ? {} : { performedBy: req.user._id }).populate("performedBy", "name").populate("handoff", "title").sort({ createdAt: -1 }).limit(6),
      req.user.role === "admin" ? User.countDocuments() : Promise.resolve(undefined),
      Notification.countDocuments({ recipient: req.user._id, isRead: false })
    ]);
    const counts = { total: all.length, pending: 0, acknowledged: 0, inProgress: 0, completed: 0, rejected: 0, overdue: 0 };
    all.forEach(h => {
      if (h.status === "Pending") counts.pending++;
      if (h.status === "Acknowledged") counts.acknowledged++;
      if (h.status === "In Progress") counts.inProgress++;
      if (h.status === "Completed") counts.completed++;
      if (h.status === "Rejected") counts.rejected++;
      if (isOverdue(h)) counts.overdue++;
    });
    const averageScore = all.length ? Math.round(all.reduce((sum, h) => sum + (h.continuityScore || 0), 0) / all.length) : 0;
    res.json({ success: true, counts, averageScore, recent, unreadNotifications: unread, ...(users !== undefined ? { teamMembers: users } : {}) });
  } catch (error) { next(error); }
}

export async function analytics(req, res, next) {
  try {
    const filter = filterFor(req.user);
    const handoffs = await Handoff.find(filter).select("status priority continuityScore deadline createdAt");
    const statuses = ["Pending", "Acknowledged", "In Progress", "Completed", "Rejected"].map(name => ({ name, value: handoffs.filter(h => h.status === name).length }));
    const priorities = ["Low", "Medium", "High", "Critical"].map(name => ({ name, value: handoffs.filter(h => h.priority === name).length }));
    const overdue = handoffs.filter(isOverdue).length;
    const averageScore = handoffs.length ? Math.round(handoffs.reduce((a, h) => a + h.continuityScore, 0) / handoffs.length) : 0;
    res.json({ success: true, total: handoffs.length, statuses, priorities, overdue, averageScore });
  } catch (error) { next(error); }
}

export async function employees(req, res, next) {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } }).select("name email role department createdAt").sort({ name: 1 });
    res.json({ success: true, employees: users });
  } catch (error) { next(error); }
}

export async function notifications(req, res, next) {
  try {
    const items = await Notification.find({ recipient: req.user._id }).populate("relatedHandoff", "title").sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, notifications: items });
  } catch (error) { next(error); }
}

export async function markNotificationRead(req, res, next) {
  try {
    const item = await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { isRead: true }, { new: true });
    if (!item) return res.status(404).json({ success: false, message: "Notification not found." });
    res.json({ success: true, notification: item });
  } catch (error) { next(error); }
}
