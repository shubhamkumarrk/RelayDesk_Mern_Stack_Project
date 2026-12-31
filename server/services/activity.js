import Activity from "../models/Activity.js";
import Notification from "../models/Notification.js";

export async function recordActivity({ handoff, user, action, description }) {
  return Activity.create({ handoff: handoff._id, performedBy: user._id, action, description });
}

export async function notify({ recipient, title, message, relatedHandoff, type = "handoff" }) {
  return Notification.create({ recipient, title, message, relatedHandoff, type });
}
