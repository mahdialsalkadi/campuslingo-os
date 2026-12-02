import type { TaskDeadline, TaskType } from "./contracts";

export interface SmartPasteResult {
  tasks: TaskDeadline[];
  warnings: string[];
}

export interface SmartPasteTaskDraft {
  title: string;
  type: TaskType;
  dueAt: string;
  weightPct: number | null;
  courseCode: string | null;
}

const WEEKDAYS: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  weds: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const MONTHS: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

function inferType(text: string): TaskType {
  if (/\bquiz\b|\bkuiz\b/i.test(text)) return "quiz";
  if (/\bexam\b|\bfinal\b|\bmidterm\b|\bpeperiksaan\b/i.test(text)) return "exam";
  if (/\bassignment\b|\bhomework\b|\btugasan\b|\bsubmission\b|\bdeadline\b/i.test(text))
    return "assignment";
  if (/\breport\b|\blaporan\b/i.test(text)) return "report";
  if (/\bproject\b|\bprojek\b/i.test(text)) return "project";
  return "assignment";
}

function parseWeight(text: string): number | null {
  const pct = /(\d{1,2}(?:\.\d+)?)\s*%/g;
  let last: number | null = null;
  for (const m of text.matchAll(pct)) {
    const n = Number.parseFloat(m[1] ?? "");
    if (Number.isFinite(n) && n > 0 && n <= 100) last = n;
  }
  return last;
}

function parseCourseCode(text: string): string | null {
  const m = /\b([A-Z]{2,4}\s?\d{3,4}[A-Z]?)\b/.exec(text);
  return m?.[1] ? m[1].replace(/\s+/g, "") : null;
}

function yearFor(month: number, now: Date): number {
  const y = now.getFullYear();
  // A past month in the same year is likely next year's instance (e.g. pasted in December for January).
  if (month < now.getMonth() - 1) return y + 1;
  return y;
}

export function parseDatePhrase(text: string, now: Date = new Date()): string | null {
  const clean = text.trim();

  let m = /\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})?\b/.exec(clean);
  if (m) {
    const month = m[2] ? MONTHS[m[2].toLowerCase()] : undefined;
    const day = m[1];
    const yearRaw = m[3];
    if (month !== undefined && day) {
      const year = yearRaw ? Number.parseInt(yearRaw, 10) : yearFor(month, now);
      return new Date(Date.UTC(year, month, Number.parseInt(day, 10), 9, 0, 0)).toISOString();
    }
  }

  m = /\b([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})?\b/.exec(clean);
  if (m) {
    const month = m[1] ? MONTHS[m[1].toLowerCase()] : undefined;
    const day = m[2];
    const yearRaw = m[3];
    if (month !== undefined && day) {
      const year = yearRaw ? Number.parseInt(yearRaw, 10) : yearFor(month, now);
      return new Date(Date.UTC(year, month, Number.parseInt(day, 10), 9, 0, 0)).toISOString();
    }
  }

  m = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(clean);
  if (m && m[1] && m[2] && m[3]) {
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 9, 0, 0)).toISOString();
  }

  m = /\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/.exec(clean);
  if (m && m[1] && m[2]) {
    // Malaysian convention: day/month/year.
    const day = Number.parseInt(m[1], 10);
    const month = Number.parseInt(m[2], 10) - 1;
    const yearRaw = m[3];
    let year = yearRaw ? Number.parseInt(yearRaw, 10) : yearFor(month, now);
    if (year < 100) year += 2000;
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      return new Date(Date.UTC(year, month, day, 9, 0, 0)).toISOString();
    }
  }

  m =
    /\b(mon|monday|tue|tues|tuesday|wed|weds|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday|sun|sunday)\b/i.exec(
      clean,
    );
  if (m && m[1]) {
    const target = WEEKDAYS[m[1].toLowerCase()] ?? 0;
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 9, 0, 0),
    );
    const diff = (target - d.getUTCDay() + 7) % 7 || 7;
    d.setUTCDate(d.getUTCDate() + diff);
    return d.toISOString();
  }

  m = /\bin\s+(\d{1,2})\s+days?\b/i.exec(clean);
  if (m && m[1]) {
    const d = new Date(now.getTime() + Number.parseInt(m[1], 10) * 86400000);
    d.setUTCHours(9, 0, 0, 0);
    return d.toISOString();
  }

  const iso = Date.parse(clean);
  if (!Number.isNaN(iso)) return new Date(iso).toISOString();

  return null;
}

export function smartParseTimeline(text: string, now: Date = new Date()): SmartPasteResult {
  const warnings: string[] = [];
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const tasks: TaskDeadline[] = [];
  let currentCourse: string | null = null;

  for (const line of lines) {
    const course = parseCourseCode(line);
    if (course && /\b(section|kumpulan|group|kuliah|lecture|tutorial)\b/i.test(line)) {
      currentCourse = course;
      continue;
    }
    if (course && line === course) {
      currentCourse = course;
      continue;
    }

    const dueAt = parseDatePhrase(line, now);
    if (!dueAt) {
      if (
        /\b(assignment|quiz|exam|report|project|tugasan|kuiz|peperiksaan|deadline|submission)\b/i.test(
          line,
        )
      ) {
        warnings.push(`Could not find a date in: "${line.slice(0, 80)}"`);
      }
      continue;
    }

    const draft: SmartPasteTaskDraft = {
      title: line.slice(0, 120),
      type: inferType(line),
      dueAt,
      weightPct: parseWeight(line),
      courseCode: parseCourseCode(line) ?? currentCourse,
    };

    tasks.push({
      id: `paste-${tasks.length}-${draft.dueAt}`,
      courseId: draft.courseCode ?? "imported",
      title: draft.title,
      type: draft.type,
      dueAt: draft.dueAt,
      weightPct: draft.weightPct ?? 10,
      linkedSlideIds: [],
      completed: false,
    });
  }

  if (lines.length > 0 && tasks.length === 0) {
    warnings.push(
      'No deadlines detected. Include a task name and a date (e.g. "Assignment 1 — 15% — due 12 Dec").',
    );
  }
  return { tasks, warnings };
}
