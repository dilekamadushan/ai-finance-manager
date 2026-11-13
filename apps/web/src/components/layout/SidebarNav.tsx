import { NavLink } from "react-router";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { NAV_ITEMS } from "./constants.ts";

export const SidebarNav = ({ onNavigate }: { onNavigate?: () => void }) => (
  <nav aria-label="Main" className="flex flex-col gap-1">
    {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        end={to === "/"}
        onClick={onNavigate}
        className={({ isActive }) =>
          mergeClassNames(
            "flex min-h-11 items-center gap-3 rounded-lg px-3 text-[15px] font-medium",
            isActive ? "bg-sidebar-active text-sidebar-active-fg" : "text-sidebar-fg hover:bg-sidebar-active/60"
          )
        }
      >
        <Icon aria-hidden="true" className="size-5" />
        {label}
      </NavLink>
    ))}
  </nav>
);
