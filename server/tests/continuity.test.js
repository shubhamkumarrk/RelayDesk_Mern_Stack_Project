import { calculateContinuityScore, isOverdue } from "../utils/continuity.js";

describe("Continuity score", () => {
  test("returns 100 when every required handoff field is present", () => {
    const result = calculateContinuityScore({
      description: "Clear description", completedWork: "Done", pendingWork: "Remaining",
      blockers: "None", context: "Context", nextAction: "Do next", incomingEmployee: "abc", deadline: new Date()
    });
    expect(result.score).toBe(100);
    expect(result.missing).toHaveLength(0);
    expect(result.level).toBe("Excellent");
  });

  test("reports missing information and a partial score", () => {
    const result = calculateContinuityScore({ description: "Description" });
    expect(result.score).toBe(15);
    expect(result.missing.length).toBeGreaterThan(0);
  });
});

describe("Overdue detection", () => {
  test("flags past-due non-completed handoffs", () => {
    expect(isOverdue({ deadline: "2020-01-01", status: "In Progress" })).toBe(true);
  });
  test("does not flag completed handoffs", () => {
    expect(isOverdue({ deadline: "2020-01-01", status: "Completed" })).toBe(false);
  });
});
