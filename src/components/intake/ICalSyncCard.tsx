"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useStore } from "@/components/state/store";
import { t } from "@/components/i18n";

export function ICalSyncCard() {
  const { state, dispatch } = useStore();
  const lang = state.language;
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ count: number; warnings: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleSync(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/sync/ical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, courseId: state.activeCourseId ?? "imported" }),
      });
      const data = (await res.json()) as { tasks?: unknown[]; warnings?: string[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Sync failed.");
        return;
      }
      const tasks = data.tasks ?? [];
      setResult({ count: tasks.length, warnings: data.warnings ?? [] });
      dispatch({ type: "ADD_TASKS", tasks: tasks as never[] });
      setUrl("");
    } catch {
      setError("Network error while syncing.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setResult(null);
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const content = await file.text();
      const res = await fetch("/api/sync/ical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ icsContent: content, courseId: state.activeCourseId ?? "imported" }),
      });
      const data = (await res.json()) as { tasks?: unknown[]; warnings?: string[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Upload failed.");
        return;
      }
      const tasks = data.tasks ?? [];
      setResult({ count: tasks.length, warnings: data.warnings ?? [] });
      dispatch({ type: "ADD_TASKS", tasks: tasks as never[] });
    } catch {
      setError("Could not read the selected file.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-semibold text-slate-900">{t(lang, "icalSync")}</h3>
      <p className="mt-1 text-xs text-slate-500">
        No UTM password required — Moodle calendar export URLs or .ics files only.
      </p>
      <form onSubmit={handleSync} className="mt-3 flex flex-wrap gap-2">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={t(lang, "icalUrlHint")}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="submit"
          disabled={busy || url.trim().length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {busy ? "…" : t(lang, "syncUrl")}
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {t(lang, "uploadIcs")}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".ics,text/calendar"
          onChange={handleFile}
          className="hidden"
        />
      </form>
      {result && (
        <div data-testid="ical-result" className="mt-2 text-sm">
          {result.count > 0 ? (
            <p className="text-emerald-700">
              ✓ {result.count} {t(lang, "parsed")}
            </p>
          ) : (
            <p className="text-amber-700">{t(lang, "warnings")}:</p>
          )}
          {result.warnings.length > 0 && (
            <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-amber-700">
              {result.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </section>
  );
}
