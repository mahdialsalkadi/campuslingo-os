import { describe, expect, it } from "vitest";
import { smartParseTimeline, parseDatePhrase } from "./smartPaste";

const NOW = new Date("2026-12-03T08:00:00Z");

describe("parseDatePhrase", () => {
  it("parses D Month format", () => {
    expect(parseDatePhrase("due 12 Dec 2026", NOW)).toBe("2026-12-12T09:00:00.000Z");
  });

  it("parses Month D format", () => {
    expect(parseDatePhrase("Deadline: Dec 20, 2026", NOW)).toBe("2026-12-20T09:00:00.000Z");
  });

  it("parses ISO dates", () => {
    expect(parseDatePhrase("Submission 2026-12-18", NOW)).toBe("2026-12-18T09:00:00.000Z");
  });

  it("parses day/month/year slashes", () => {
    expect(parseDatePhrase("due 15/12/2026", NOW)).toBe("2026-12-15T09:00:00.000Z");
  });

  it("parses relative weekday as next occurrence", () => {
    expect(parseDatePhrase("due Monday", NOW)).toBe("2026-12-07T09:00:00.000Z");
  });

  it("returns null when no date found", () => {
    expect(parseDatePhrase("no date here", NOW)).toBeNull();
  });
});

describe("smartParseTimeline", () => {
  it("parses a Moodle-style timeline with weights", () => {
    const text = [
      "SCSA1013 Section 02 — Machine Learning",
      "Quiz 2: Regression & Overfitting — 15% — due 5 Dec 2026",
      "Assignment 2: Model Evaluation Report (20%) — due 12/12/2026",
      "Final Exam 40% — 2026-12-18",
    ].join("\n");
    const { tasks, warnings } = smartParseTimeline(text, NOW);
    expect(warnings).toEqual([]);
    expect(tasks).toHaveLength(3);
    expect(tasks[0]!.type).toBe("quiz");
    expect(tasks[0]!.weightPct).toBe(15);
    expect(tasks[1]!.weightPct).toBe(20);
    expect(tasks[1]!.type).toBe("assignment");
    expect(tasks[2]!.type).toBe("exam");
    expect(tasks[2]!.weightPct).toBe(40);
  });

  it("warns on lines with task keywords but no date", () => {
    const { tasks, warnings } = smartParseTimeline("Assignment 3: TBD", NOW);
    expect(tasks).toHaveLength(0);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it("returns no tasks for empty input", () => {
    const { tasks } = smartParseTimeline("", NOW);
    expect(tasks).toHaveLength(0);
  });
});
