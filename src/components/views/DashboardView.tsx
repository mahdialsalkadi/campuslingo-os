"use client";

import { useMemo } from "react";
import { useStore } from "@/components/state/store";
import { t } from "@/components/i18n";
import { computeMarksAtRisk } from "@/domain/marksAtRisk";
import { SmartPasteCard } from "@/components/intake/SmartPasteCard";
import { ICalSyncCard } from "@/components/intake/ICalSyncCard";
import { SlideImportCard } from "@/components/intake/SlideImportCard";
import { QuickReviewCard } from "@/components/views/QuickReviewCard";

function severityClasses(severity: "safe" | "warning" | "danger"): string {
  if (severity === "danger") return "bg-red-50 text-red-700";
  if (severity === "warning") return "bg-amber-50 text-amber-700";
  return "bg-emerald-50 text-emerald-700";
}

function daysLeftLabel(daysLeft: number, lang: "en" | "ms"): string {
  if (daysLeft <= 0) return t(lang, "overdue");
  return `${t(lang, "dueIn")} ${Math.ceil(daysLeft)} ${t(lang, "days")}`;
}

export function DashboardView() {
  const { state, dispatch, liveCards } = useStore();
  const lang = state.language;
  const now = Date.now();

  const rows = useMemo(() => {
    return state.tasks
      .filter((task) => task.courseId === state.activeCourseId || state.activeCourseId === null)
      .map((task) => ({ task, result: computeMarksAtRisk(task, liveCards, now) }))
      .sort((a, b) => a.task.dueAt.localeCompare(b.task.dueAt));
  }, [state.tasks, state.activeCourseId, liveCards, now]);

  const totalWeight = rows.reduce((sum, r) => sum + r.task.weightPct, 0);
  const linkedSlides = state.slides.filter((s) => s.courseId === state.activeCourseId);
  const fsrsCount = liveCards.filter(
    (c) => linkedSlides.some((s) => s.id === c.slideId) || true,
  ).length;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 lg:grid-cols-3">
        <SmartPasteCard />
        <ICalSyncCard />
        <SlideImportCard />
      </div>

      <QuickReviewCard />

      <section className="rounded-xl border border-slate-200 bg-white p-4" data-testid="risk-table">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-semibold text-slate-900">{t(lang, "upcomingDeadlines")}</h2>
          <p className="text-xs text-slate-500">
            {t(lang, "totalWeight")}: <span className="font-mono">{totalWeight}%</span> · FSRS
            cards: <span className="font-mono">{fsrsCount}</span>
          </p>
        </div>

        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t(lang, "noDeadlines")}</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-3">Task</th>
                  <th className="py-2 pr-3">{t(lang, "weight")}</th>
                  <th className="py-2 pr-3">{t(lang, "dueIn")}</th>
                  <th className="py-2 pr-3">FSRS R̄</th>
                  <th className="py-2 pr-3 text-right">{t(lang, "marksAtRisk")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ task, result }) => (
                  <tr key={task.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-2.5 pr-3">
                      <p className="font-medium text-slate-800">{task.title}</p>
                      <p className="text-xs text-slate-400">
                        {task.type} ·{" "}
                        {new Date(task.dueAt).toLocaleDateString(lang === "ms" ? "ms-MY" : "en-MY")}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3">
                      <label className="sr-only" htmlFor={`weight-${task.id}`}>
                        {t(lang, "weight")}
                      </label>
                      <input
                        id={`weight-${task.id}`}
                        data-testid={`weight-input-${task.id}`}
                        type="number"
                        min={0}
                        max={100}
                        step={0.5}
                        value={task.weightPct}
                        onChange={(e) => {
                          const v = Number.parseFloat(e.target.value);
                          if (Number.isFinite(v) && v >= 0 && v <= 100) {
                            dispatch({ type: "UPDATE_TASK_WEIGHT", taskId: task.id, weightPct: v });
                          }
                        }}
                        className="w-16 rounded-md border border-slate-300 px-2 py-1 text-right font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                      <span className="ml-1 text-xs text-slate-400">%</span>
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {daysLeftLabel(result.daysLeft, lang)}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-slate-600">
                      {Math.round(result.avgRetrievability * 100)}%
                    </td>
                    <td className="py-2.5 pr-3 text-right">
                      <span
                        data-testid={`risk-${task.id}`}
                        className={`inline-block rounded-md px-2.5 py-1 font-mono text-sm font-semibold ${severityClasses(result.severity)}`}
                      >
                        {result.marksAtRisk.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
