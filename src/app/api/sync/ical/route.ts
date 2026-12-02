import { NextResponse } from "next/server";
import { eventsToTaskDeadlines, parseIcs } from "@/domain/icalParser";

const MAX_BYTES = 512 * 1024;
const ALLOWED_HOST_SUFFIXES = [
  "elearning.utm.my",
  "utm.my",
  "moodle.org",
  "github.com",
  "githubusercontent.com",
  "raw.githubusercontent.com",
];

interface SyncRequestBody {
  url?: unknown;
  icsContent?: unknown;
  courseId?: unknown;
  defaultWeightPct?: unknown;
}

function isSafeIcalUrl(raw: string): URL | null {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase();
    const allowed = ALLOWED_HOST_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`));
    return allowed ? url : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  let body: SyncRequestBody;
  try {
    body = (await request.json()) as SyncRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const courseId =
    typeof body.courseId === "string" && body.courseId.length > 0 ? body.courseId : "imported";
  const defaultWeightPct =
    typeof body.defaultWeightPct === "number" &&
    body.defaultWeightPct > 0 &&
    body.defaultWeightPct <= 100
      ? body.defaultWeightPct
      : 10;

  let icsContent: string | null = null;

  if (typeof body.icsContent === "string" && body.icsContent.length > 0) {
    if (body.icsContent.length > MAX_BYTES) {
      return NextResponse.json({ error: "iCal content too large (max 512KB)." }, { status: 400 });
    }
    icsContent = body.icsContent;
  } else if (typeof body.url === "string" && body.url.length > 0) {
    const url = isSafeIcalUrl(body.url);
    if (!url) {
      return NextResponse.json(
        {
          error:
            "Only iCal export URLs from UTM (elearning.utm.my) or whitelisted hosts are allowed.",
        },
        { status: 400 },
      );
    }
    try {
      const res = await fetch(url.toString(), {
        headers: { Accept: "text/calendar, text/plain" },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: `Moodle iCal fetch failed: HTTP ${res.status}` },
          { status: 502 },
        );
      }
      const text = await res.text();
      if (text.length > MAX_BYTES) {
        return NextResponse.json(
          { error: "Downloaded calendar too large (max 512KB)." },
          { status: 400 },
        );
      }
      icsContent = text;
    } catch {
      return NextResponse.json(
        { error: "Could not reach the Moodle iCal URL (timeout or network error)." },
        { status: 502 },
      );
    }
  } else {
    return NextResponse.json(
      { error: "Provide either a `url` or `icsContent` field." },
      { status: 400 },
    );
  }

  const parsed = parseIcs(icsContent);
  const tasks = eventsToTaskDeadlines(parsed.events, courseId, defaultWeightPct);

  return NextResponse.json({ tasks, warnings: parsed.warnings, count: tasks.length });
}
