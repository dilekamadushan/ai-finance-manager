import { BookOpen, ChartColumn, House, List, Plus, Repeat, TriangleAlert } from "lucide-react";
import { AiIcon } from "../common/AiIcon.tsx";
import type { NavItem } from "./types.ts";

export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", label: "Dashboard", icon: House },
  { to: "/entries/new", label: "New entry", icon: Plus },
  { to: "/transactions", label: "Transactions", icon: List },
  { to: "/reports", label: "Reports", icon: ChartColumn },
  { to: "/alerts", label: "Alerts", icon: TriangleAlert },
  { to: "/chat", label: "Ask AI", icon: AiIcon },
  { to: "/accounts", label: "Accounts", icon: BookOpen },
  { to: "/recurring", label: "Recurring", icon: Repeat },
];
