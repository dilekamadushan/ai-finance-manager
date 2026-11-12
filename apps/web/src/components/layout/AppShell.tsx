import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar.tsx";
import { TopBar } from "./TopBar.tsx";

export const AppShell = () => (
  <div className="flex min-h-screen">
    <Sidebar />
    <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-4 pb-12 sm:px-8 lg:px-10">
      <TopBar />
      <Outlet />
    </main>
  </div>
);
