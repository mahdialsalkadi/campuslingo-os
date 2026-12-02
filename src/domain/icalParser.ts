import type { TaskDeadline, TaskType } from "./contracts";

export interface IcalEvent {
  uid: string;
  summary: string;
  description?: string;
  start: string;
  end?: string;
}

export interface IcalParseResult {
  events: IcalEvent[];
  warnings: string[];
}

function unfoldLines(raw: string): string[] {
  const folded = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  const lines: string[] = [];
  for (const line of folded) {
    if ((line.startsWith(" ") || line.startsWith("\t")) && lines.length > 0) {
      lines[lines.length - 1] += line.slice(1);
    } else if (line.length > 0) {
      lines.push(line);
    }
  }
  return lines;
}

function unescapeText(value: string): string {
  return value
    .replace(/\\n/gi, " ")
    .replace(/\\,/g, ",")
    .replace(/\\;/g, ";")
    .replace(/\\\\/g, "\\")
    .trim();
}

function parseIcsDate(value: string, hasTzid: boolean): string {
  const trimmed = value.trim();
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2}))?/.exec(trimmed);
  if (!m) return "";
  const [, y, mo, d, h = "00", mi = "00", s = "00"] = m;
  const isUtc = /Z$/i.test(trimmed);
  // TZID times are converted client-agnostic via the fixed Malaysia offset (MYT = UTC+8),
  // matching UTM/Moodle calendars; plain floating times are treated as UTC.
  const offsetHours = hasTzid && !isUtc ? 8 : 0;
  const parsed = Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s}Z`) - offsetHours * 3600000;
  return Number.isNaN(parsed) ? "" : new Date(parsed).toISOString();
}

function propertyValue(line: string): { key: string; params: string[]; value: string } | null {
  const idx = line.indexOf(":");
  if (idx === -1) return null;
  const head = line.slice(0, idx);
  const value = line.slice(idx + 1);
  const headParts = head.split(";");
  return { key: (headParts[0] ?? head).toUpperCase(), params: headParts.slice(1), value };
}

export function parseIcs(raw: string): IcalParseResult {
  const warnings: string[] = [];
  const events: IcalEvent[] = [];

  if (!/^BEGIN:VCALENDAR/im.test(raw)) {
    return { events: [], warnings: ["Content does not look like an iCalendar (.ics) file."] };
  }

  let current: Partial<IcalEvent> | null = null;
  for (const line of unfoldLines(raw)) {
    const prop = propertyValue(line);
    if (!prop) continue;
    const { key, params, value } = prop;
    if (key === "BEGIN" && value.toUpperCase() === "VEVENT") {
      current = {};
      continue;
    }
    if (key === "END" && value.toUpperCase() === "VEVENT") {
      if (current && current.summary && current.start) {
        events.push({
          uid: current.uid ?? `${current.start}-${events.length}`,
          summary: current.summary,
          description: current.description,
          start: current.start,
          end: current.end,
        });
      } else {
        warnings.push("Skipped an event missing a summary or start date.");
      }
      current = null;
      continue;
    }
    if (!current) continue;
    if (key === "UID") current.uid = unescapeText(value);
    else if (key === "SUMMARY") current.summary = unescapeText(value);
    else if (key === "DESCRIPTION") current.description = unescapeText(value);
    else if (key === "DTSTART") {
      const allDay = params.some((p) => p.toUpperCase().includes("VALUE=DATE"));
      current.start = allDay
        ? new Date(
            `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}T09:00:00Z`,
          ).toISOString()
        : parseIcsDate(
            value,
            params.some((p) => p.toUpperCase().startsWith("TZID")),
          );
    } else if (key === "DTEND") {
      current.end = parseIcsDate(
        value,
        params.some((p) => p.toUpperCase().startsWith("TZID")),
      );
    }
  }

  if (events.length === 0) {
    warnings.push("No VEVENT entries found in the calendar.");
  }
  return { events, warnings };
}

const TYPE_PATTERNS: Array<{ type: TaskType; pattern: RegExp }> = [
  { type: "quiz", pattern: /\bquiz\b|\btest\b|\bkuiz\b/i },
  { type: "exam", pattern: /\bexam\b|\bfinal\b|\bmidterm\b|\bpeperiksaan\b/i },
  { type: "report", pattern: /\breport\b|\blaporan\b/i },
  { type: "project", pattern: /\bproject\b|\bprojek\b/i },
  {
    type: "assignment",
    pattern: /\bassignment\b|\bhomework\b|\btugasan\b|\bsubmission\b|\bdeadline\b/i,
  },
];

function inferTaskType(summary: string): TaskType {
  for (const { type, pattern } of TYPE_PATTERNS) {
    if (pattern.test(summary)) return type;
  }
  return "assignment";
}

function inferWeightPct(title: string, description?: string): number | null {
  const text = `${title} ${description ?? ""}`;
  const pct = /(\d{1,2}(?:\.\d+)?)\s*%/.exec(text);
  if (pct) {
    const n = Number.parseFloat(pct[1] ?? "");
    if (Number.isFinite(n) && n > 0 && n <= 100) return n;
  }
  return null;
}

export function eventsToTaskDeadlines(
  events: IcalEvent[],
  courseId: string,
  defaultWeightPct = 10,
): TaskDeadline[] {
  return events.map((event, i) => ({
    id: `ical-${event.uid || i}`,
    courseId,
    title: event.summary,
    type: inferTaskType(event.summary),
    dueAt: event.start,
    weightPct: inferWeightPct(event.summary, event.description) ?? defaultWeightPct,
    linkedSlideIds: [],
    completed: false,
  }));
}
