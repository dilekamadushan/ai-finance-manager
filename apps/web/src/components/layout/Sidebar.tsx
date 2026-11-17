import { BASE_CURRENCY } from "@spiich/shared";
import { Brand } from "./Brand.tsx";
import { SidebarNav } from "./SidebarNav.tsx";

export const Sidebar = () => (
  <aside className="hidden w-62 shrink-0 flex-col gap-7 bg-sidebar px-4 py-6 lg:flex">
    <Brand />
    <SidebarNav />
    <div className="mt-auto rounded-lg bg-sidebar-active/50 p-3 text-sm text-sidebar-fg">
      <p className="font-medium text-sidebar-active-fg">Demo Company</p>
      <p>Base currency {BASE_CURRENCY}</p>
    </div>
  </aside>
);
