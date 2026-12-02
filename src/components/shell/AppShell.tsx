"use client";

import { useStore } from "@/components/state/store";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopBar } from "@/components/shell/TopBar";
import { LandingGate } from "@/components/shell/LandingGate";
import { DashboardView } from "@/components/views/DashboardView";
import { StudioView } from "@/components/views/StudioView";
import { CampusLingoView } from "@/components/views/CampusLingoView";
import { CoachView } from "@/components/views/CoachView";

export function AppShell() {
  const { state } = useStore();

  if (!state.demoMode) {
    return <LandingGate />;
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto bg-slate-50 p-4 md:p-6">
          {state.view === "dashboard" && <DashboardView />}
          {state.view === "studio" && <StudioView />}
          {state.view === "campuslingo" && <CampusLingoView />}
          {state.view === "coach" && <CoachView />}
        </main>
      </div>
    </div>
  );
}
