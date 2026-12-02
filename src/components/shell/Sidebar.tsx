"use client";

import { useStore, type ViewId } from "@/components/state/store";
import { t } from "@/components/i18n";

const TABS: Array<{ id: ViewId; icon: string }> = [
  { id: "dashboard", icon: "📊" },
  { id: "studio", icon: "📑" },
  { id: "campuslingo", icon: "⚔️" },
  { id: "coach", icon: "🧭" },
];

export function Sidebar() {
  const { state, dispatch } = useStore();
  return (
    <aside className="flex w-full shrink-0 flex-row gap-1 border-b border-slate-200 bg-white px-2 py-2 md:h-screen md:w-60 md:flex-col md:border-b-0 md:border-r md:px-3 md:py-4">
      <div className="hidden px-2 pb-4 md:block">
        <p className="text-lg font-bold tracking-tight text-indigo-700">CampusLingo OS</p>
        <p className="mt-1 text-xs text-slate-500">UTM Study OS · Jom Bina</p>
      </div>
      <nav className="flex flex-1 flex-row gap-1 md:flex-col">
        {TABS.map((tab) => {
          const active = state.view === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => dispatch({ type: "SET_VIEW", view: tab.id })}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 md:justify-start ${
                active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <span aria-hidden>{tab.icon}</span>
              <span className="hidden md:inline">{t(state.language, tab.id)}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
