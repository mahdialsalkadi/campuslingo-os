"use client";

import { useStore } from "@/components/state/store";

export function CoachView() {
  const { state } = useStore();
  const tasks = state.tasks.filter((tk) => tk.courseId === state.activeCourseId);
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="text-sm text-slate-500">
        {state.language === "ms"
          ? "Jurug Tugasan (pecahan milestone, pin slaide, semak rubrik) tiba dalam Milestone F10."
          : "Assignment Coach (milestone breakdown, slide pins, rubric checks) arrives in Milestone F10."}
      </p>
      {tasks.length > 0 && (
        <p className="mt-3 text-sm text-slate-600">
          {tasks.length} assignments tracked for coaching.
        </p>
      )}
    </div>
  );
}
