"use client";

import { useMemo } from "react";
import { useStore } from "@/components/state/store";
import { t } from "@/components/i18n";
import { computeMarksAtRisk } from "@/domain/marksAtRisk";

export function TopBar() {
  const { state, dispatch, liveCards } = useStore();
  const lang = state.language;

  const totalRisk = useMemo(() => {
    const now = Date.now();
    return state.tasks.reduce((sum, task) => {
      if (task.completed || task.courseId !== state.activeCourseId) return sum;
      return sum + computeMarksAtRisk(task, liveCards, now).marksAtRisk;
    }, 0);
  }, [state.tasks, state.activeCourseId, liveCards]);

  const riskLabel = Math.round(totalRisk * 10) / 10;
  const severity = riskLabel >= 10 ? "danger" : riskLabel >= 3 ? "warning" : "safe";
  const pillClass =
    severity === "danger"
      ? "bg-red-50 text-red-700"
      : severity === "warning"
        ? "bg-amber-50 text-amber-700"
        : "bg-emerald-50 text-emerald-700";

  const activeCourse = state.courses.find((c) => c.id === state.activeCourseId);

  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 md:px-5">
      {activeCourse ? (
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-sm font-medium text-slate-700">
          {activeCourse.code}
        </span>
      ) : (
        <span className="rounded-md bg-slate-50 px-2.5 py-1 text-sm text-slate-400">
          {t(lang, "activeCourse")}: —
        </span>
      )}

      {state.demoMode && (
        <span className="rounded-md bg-violet-50 px-2.5 py-1 text-sm font-semibold text-violet-700">
          ● {t(lang, "demoMode")}
        </span>
      )}

      <span
        data-testid="marks-at-risk-pill"
        className={`ml-auto rounded-md px-3 py-1 font-mono text-sm font-semibold ${pillClass}`}
      >
        {t(lang, "marksAtRisk")}: {riskLabel.toFixed(1)}%
      </span>

      <div
        className="flex overflow-hidden rounded-md border border-slate-300"
        role="group"
        aria-label={t(lang, "language")}
      >
        {(["en", "ms"] as const).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => dispatch({ type: "SET_LANGUAGE", language: code })}
            className={`px-2.5 py-1 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${
              lang === code
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>

      {state.demoMode && (
        <button
          type="button"
          onClick={() => dispatch({ type: "RESET" })}
          className="rounded-md border border-slate-300 px-2.5 py-1 text-sm text-slate-600 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          {t(lang, "resetDemo")}
        </button>
      )}
    </header>
  );
}
