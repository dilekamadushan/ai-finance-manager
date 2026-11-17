import type { ComponentType } from "react";

/** `icon` is a lucide icon, or AiIcon for the AI pages. */
export type NavItem = { to: string; label: string; icon: ComponentType<{ className?: string }> };
