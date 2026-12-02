"use client";

import { useStore, useLoadDemo } from "@/components/state/store";
import { t } from "@/components/i18n";

export function LandingGate() {
  const { state } = useStore();
  const loadDemo = useLoadDemo();
  const lang = state.language;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-12 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-slate-900 md:text-5xl">
        CampusLingo <span className="text-indigo-600">OS</span>
      </h1>
      <p className="mt-3 max-w-xl text-lg text-slate-600">{t(lang, "tagline")}</p>
      <ul className="mt-6 grid gap-2 text-left text-sm text-slate-600 sm:grid-cols-2">
        <li className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          📊 {t(lang, "dashboard")}
        </li>
        <li className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          📑 {t(lang, "studio")}
        </li>
        <li className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          ⚔️ {t(lang, "campuslingo")}
        </li>
        <li className="rounded-lg border border-slate-200 bg-white px-4 py-3">
          🧭 {t(lang, "coach")}
        </li>
      </ul>
      <button
        type="button"
        data-testid="try-demo"
        onClick={loadDemo}
        className="mt-8 rounded-xl bg-indigo-600 px-8 py-4 text-lg font-bold text-white shadow-md shadow-indigo-200 transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        🚀 {t(lang, "tryDemo")}
      </button>
      <p className="mt-3 text-sm text-slate-500">{t(lang, "liveDemoHint")}</p>
    </main>
  );
}
