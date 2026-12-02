"use client";

import { useStore } from "@/components/state/store";

export function CampusLingoView() {
  const { state } = useStore();
  const ready = state.slides.length > 0 && state.cards.length > 0;
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
      <p className="text-sm text-slate-500">
        {state.language === "ms"
          ? "Raid CampusLingo (nod, XP, kuiz suara) tiba dalam Milestone F06."
          : "CampusLingo raid (nodes, XP, voice quizzes) arrives in Milestone F06."}
      </p>
      {ready && (
        <p className="mt-3 font-mono text-sm text-indigo-700">
          {state.cards.length} FSRS cards armed from imported slides.
        </p>
      )}
    </div>
  );
}
