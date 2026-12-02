import { describe, expect, it } from "vitest";
import { parseIcs, eventsToTaskDeadlines } from "./icalParser";

const SAMPLE = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Moodle//UTM//EN",
  "BEGIN:VEVENT",
  "UID:evt-001@utm.my",
  "SUMMARY:Quiz 2: Regression (15%)",
  "DESCRIPTION:Covers weeks 6-8\\nBring calculator",
  "DTSTART;TZID=Asia/Kuala_Lumpur:20261210T090000",
  "DTEND;TZID=Asia/Kuala_Lumpur:20261210T100000",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:evt-002@utm.my",
  "SUMMARY:Assignment 2 submission deadline — 20%",
  "DTSTART:20261214T160000Z",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

describe("parseIcs", () => {
  it("parses VEVENTs with UTC and TZID start times", () => {
    const { events, warnings } = parseIcs(SAMPLE);
    expect(warnings).toEqual([]);
    expect(events).toHaveLength(2);
    expect(events[0]!.summary).toBe("Quiz 2: Regression (15%)");
    expect(events[0]!.description).toContain("weeks 6-8");
    expect(events[0]!.start).toBe("2026-12-10T01:00:00.000Z");
    expect(events[1]!.start).toBe("2026-12-14T16:00:00.000Z");
  });

  it("unfolds folded lines", () => {
    const folded = SAMPLE.replace(
      "SUMMARY:Assignment 2 submission deadline — 20%",
      "SUMMARY:Assignment 2 submission\r\n  deadline — 20%",
    );
    const { events } = parseIcs(folded);
    expect(events[1]!.summary).toContain("deadline — 20%");
  });

  it("rejects non-ics content", () => {
    const { events, warnings } = parseIcs("hello world");
    expect(events).toHaveLength(0);
    expect(warnings.length).toBeGreaterThan(0);
  });

  it("warns when no events exist", () => {
    const { events, warnings } = parseIcs("BEGIN:VCALENDAR\r\nEND:VCALENDAR");
    expect(events).toHaveLength(0);
    expect(warnings.length).toBeGreaterThan(0);
  });
});

describe("eventsToTaskDeadlines", () => {
  it("maps events to typed deadlines with weight inference", () => {
    const { events } = parseIcs(SAMPLE);
    const tasks = eventsToTaskDeadlines(events, "utm-demo", 10);
    expect(tasks).toHaveLength(2);
    expect(tasks[0]!.type).toBe("quiz");
    expect(tasks[0]!.weightPct).toBe(15);
    expect(tasks[1]!.type).toBe("assignment");
    expect(tasks[1]!.weightPct).toBe(20);
    expect(tasks[0]!.courseId).toBe("utm-demo");
    expect(tasks[0]!.completed).toBe(false);
  });

  it("falls back to default weight when none found", () => {
    const tasks = eventsToTaskDeadlines(
      [{ uid: "x", summary: "Report due", start: "2026-12-20T09:00:00Z" }],
      "c1",
      12,
    );
    expect(tasks[0]!.weightPct).toBe(12);
    expect(tasks[0]!.type).toBe("report");
  });
});
