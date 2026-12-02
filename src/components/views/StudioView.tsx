"use client";

import { useStore } from "@/components/state/store";

export function StudioView() {
  const { state } = useStore();
  const decks = state.slides.filter((s) => s.courseId === state.activeCourseId);
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="text-sm text-slate-500">
        {state.language === "ms"
          ? "Studio Slaide penuh (PDF.js + anotasi) tiba dalam Milestone F04."
          : "Full Slide Studio (PDF.js + annotations) arrives in Milestone F04."}
      </p>
      {decks.length > 0 && (
        <ul className="mx-auto mt-4 max-w-md space-y-2 text-left">
          {decks.map((s) => (
            <li key={s.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <span className="font-medium text-slate-800">{s.title}</span>
              <span className="ml-2 text-xs text-slate-400">{s.pageCount} pages</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
