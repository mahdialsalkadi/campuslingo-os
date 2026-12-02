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

describe("computeMarksAtRisk", () => {
  it("flags high risk when deadline is near and retrievability is low", () => {
    const cards: FsrsCardRecord[] = [
      {
        id: "c1",
        slideId: "s1",
        page: 4,
        prompt: "Define eigenvector",
        referenceAnswer: "Non-zero vector scaled by matrix",
        stability: 1.2,
        difficulty: 6.5,
        retrievability: 0.35,
        dueAt: "2026-12-03T00:00:00Z",
      },
    ];
    const result = computeMarksAtRisk(baseTask, cards, NOW);
    expect(result.marksAtRisk).toBeGreaterThan(8);
    expect(result.severity).toBe("danger");
  });

  it("drops to safe when cards are mastered", () => {
    const cards: FsrsCardRecord[] = [
      {
        id: "c1",
        slideId: "s1",
        page: 4,
        prompt: "Define eigenvector",
        referenceAnswer: "Non-zero vector scaled by matrix",
        stability: 18,
        difficulty: 4,
        retrievability: 0.96,
        dueAt: "2026-12-20T00:00:00Z",
      },
    ];
    const result = computeMarksAtRisk(baseTask, cards, NOW);
    expect(result.marksAtRisk).toBeLessThan(1);
    expect(result.severity).toBe("safe");
  });

  it("returns zero risk for completed tasks", () => {
    const result = computeMarksAtRisk({ ...baseTask, completed: true }, [], NOW);
    expect(result.marksAtRisk).toBe(0);
    expect(result.severity).toBe("safe");
  });
});
