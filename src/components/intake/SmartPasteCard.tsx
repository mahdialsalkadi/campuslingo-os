"use client";

import { useState, type FormEvent } from "react";
import { useStore } from "@/components/state/store";
import { t } from "@/components/i18n";
import { smartParseTimeline } from "@/domain/smartPaste";

export function SmartPasteCard() {
  const { state, dispatch } = useStore();
  const lang = state.language;
  const [text, setText] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [parsedCount, setParsedCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleParse(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setWarnings([]);
    setParsedCount(null);
    const result = smartParseTimeline(text);
    if (result.tasks.length === 0) {
      setError(result.warnings[0] ?? "No deadlines detected.");
      setWarnings(result.warnings);
      return;
    }
    setWarnings(result.warnings);
    setParsedCount(result.tasks.length);
    dispatch({ type: "ADD_TASKS", tasks: result.tasks });
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="font-semibold text-slate-900">{t(lang, "smartPaste")}</h3>
      <form onSubmit={handleParse} className="mt-3 space-y-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t(lang, "pasteHint")}
          rows={4}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
        <button
          type="submit"
          disabled={text.trim().length === 0}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {t(lang, "parse")}
        </button>
      </form>
      {parsedCount !== null && (
        <p data-testid="smart-paste-result" className="mt-2 text-sm text-emerald-700">
          ✓ {parsedCount} {t(lang, "parsed")}
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      {warnings.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-700">
          {warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
