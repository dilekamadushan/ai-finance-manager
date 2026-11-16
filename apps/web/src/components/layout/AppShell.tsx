import { Outlet } from "react-router";
import { useAnomalyLiveUpdates } from "@/features/anomalies/index.ts";
import { Sidebar } from "./Sidebar.tsx";
import { TopBar } from "./TopBar.tsx";

/** The alerts stream stays open on every page, so the bell count is always current. */
export const AppShell = () => {
  useAnomalyLiveUpdates();

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-4 pb-12 sm:px-8 lg:px-10">
        <TopBar />
        <Outlet />
      </main>
    </div>
  );
};
