import type { EntryStatus } from "@spiich/shared";
import { cn } from "@/lib/cn.ts";

const STATUS_STYLES: Record<EntryStatus | "flagged", { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-accent-soft text-accent-text" },
  posted: { label: "Posted", className: "bg-info-soft text-info-text" },
  reversed: { label: "Reversed", className: "bg-surface-muted text-text-muted" },
  flagged: { label: "Flagged", className: "bg-accent text-accent-fg" },
};

export const StatusBadge = ({ status }: { status: EntryStatus | "flagged" }) => (
  <span
    className={cn("rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap", STATUS_STYLES[status].className)}
  >
    {STATUS_STYLES[status].label}
  </span>
);
