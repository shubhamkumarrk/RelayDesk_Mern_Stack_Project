const checks = [
  ["description", 15, "Add a clear description of the work."],
  ["completedWork", 10, "Summarize work already completed."],
  ["pendingWork", 15, "Explain what remains pending."],
  ["blockers", 10, "State blockers, or explicitly write 'None'."],
  ["context", 10, "Add useful context for the next employee."],
  ["nextAction", 20, "Specify the next concrete action."],
  ["incomingEmployee", 10, "Assign an incoming employee."],
  ["deadline", 10, "Set a realistic deadline."]
];

export function calculateContinuityScore(data) {
  let score = 0;
  const missing = [];
  for (const [field, weight, suggestion] of checks) {
    const value = data[field];
    const present = value !== undefined && value !== null && String(value).trim().length > 0;
    if (present) score += weight;
    else missing.push({ field, suggestion, weight });
  }
  const level = score >= 85 ? "Excellent" : score >= 65 ? "Good" : score >= 40 ? "Needs attention" : "Incomplete";
  return { score, level, missing, suggestions: missing.map(item => item.suggestion) };
}

export function isOverdue(handoff, now = new Date()) {
  return new Date(handoff.deadline) < now && handoff.status !== "Completed";
}
