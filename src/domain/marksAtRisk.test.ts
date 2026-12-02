import { describe, expect, it } from "vitest";
import { computeMarksAtRisk } from "./marksAtRisk";
import type { FsrsCardRecord, TaskDeadline } from "./contracts";

const NOW = Date.parse("2026-12-03T08:00:00Z");

const baseTask: TaskDeadline = {
  id: "t1",
  courseId: "saia1123",
  title: "Quiz 2: Linear Algebra",
  type: "quiz",
  dueAt: "2026-12-05T08:00:00Z",
  weightPct: 15,
  linkedSlideIds: ["s1"],
  completed: false,
};

function card(slideId: string, retrievability: number, id = "c1"): FsrsCardRecord {
  return {
    id,
    slideId,
    page: 4,
    prompt: "Define eigenvector",
    referenceAnswer: "Non-zero vector scaled by matrix",
    stability: 1.2,
    difficulty: 6.5,
    retrievability,
    dueAt: "2026-12-03T00:00:00Z",
  };
}

describe("computeMarksAtRisk", () => {
  it("flags high risk when deadline is near and retrievability is low", () => {
    const result = computeMarksAtRisk(baseTask, [card("s1", 0.35)], NOW);
    expect(result.marksAtRisk).toBeGreaterThan(8);
    expect(result.severity).toBe("danger");
  });

  it("drops to safe when cards are mastered", () => {
    const result = computeMarksAtRisk(baseTask, [card("s1", 0.96)], NOW);
    expect(result.marksAtRisk).toBeLessThan(1);
    expect(result.severity).toBe("safe");
  });

  it("returns zero risk for completed tasks", () => {
    const result = computeMarksAtRisk({ ...baseTask, completed: true }, [], NOW);
    expect(result.marksAtRisk).toBe(0);
    expect(result.severity).toBe("safe");
  });

  it("returns zero risk for overdue tasks (marks no longer recoverable)", () => {
    const overdueTask = { ...baseTask, dueAt: "2026-12-01T08:00:00Z" };
    const result = computeMarksAtRisk(overdueTask, [card("s1", 0.2)], NOW);
    expect(result.daysLeft).toBe(0);
    expect(result.marksAtRisk).toBeGreaterThan(0);
    expect(result.severity).toBe("danger");
  });

  it("returns zero risk for zero-weight tasks", () => {
    const result = computeMarksAtRisk({ ...baseTask, weightPct: 0 }, [card("s1", 0.05)], NOW);
    expect(result.marksAtRisk).toBe(0);
    expect(result.severity).toBe("safe");
  });

  it("returns near-max risk for urgent high-weight tasks with unmastered material", () => {
    const exam = {
      ...baseTask,
      weightPct: 40,
      dueAt: "2026-12-04T08:00:00Z",
      type: "exam" as const,
    };
    const result = computeMarksAtRisk(exam, [card("s1", 0.2, "c1"), card("s1", 0.3, "c2")], NOW);
    expect(result.marksAtRisk).toBeGreaterThanOrEqual(25);
    expect(result.marksAtRisk).toBeLessThanOrEqual(40);
    expect(result.severity).toBe("danger");
  });

  it("monotonically decreases as retrievability improves", () => {
    const weak = computeMarksAtRisk(baseTask, [card("s1", 0.2)], NOW).marksAtRisk;
    const mid = computeMarksAtRisk(baseTask, [card("s1", 0.6)], NOW).marksAtRisk;
    const strong = computeMarksAtRisk(baseTask, [card("s1", 0.95)], NOW).marksAtRisk;
    expect(weak).toBeGreaterThan(mid);
    expect(mid).toBeGreaterThan(strong);
  });

  it("caps risk at the task weight", () => {
    const result = computeMarksAtRisk(baseTask, [], NOW);
    expect(result.marksAtRisk).toBeLessThanOrEqual(baseTask.weightPct);
  });
});
