import { BookOpen, ChartColumn, House, List, MessageSquare, Plus, Repeat, TriangleAlert } from "lucide-react";
import type { NavItem } from "./types.ts";

export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/", label: "Dashboard", icon: House },
  { to: "/entries/new", label: "New entry", icon: Plus },
  { to: "/transactions", label: "Transactions", icon: List },
  { to: "/reports", label: "Reports", icon: ChartColumn },
  { to: "/alerts", label: "Alerts", icon: TriangleAlert },
  { to: "/chat", label: "Ask AI", icon: MessageSquare },
  { to: "/accounts", label: "Accounts", icon: BookOpen },
  { to: "/recurring", label: "Recurring", icon: Repeat },
];
