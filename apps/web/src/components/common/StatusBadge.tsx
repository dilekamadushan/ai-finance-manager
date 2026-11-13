import type { EntryStatus } from "@spiich/shared";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";

const STATUS_STYLES: Record<EntryStatus, { label: string; className: string }> = {
  draft: { label: "Draft", className: "bg-accent-soft text-accent-text" },
  posted: { label: "Posted", className: "bg-info-soft text-info-text" },
};

export const StatusBadge = ({ status }: { status: EntryStatus }) => (
  <span
    className={mergeClassNames(
      "rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap",
      STATUS_STYLES[status].className
    )}
  >
    {STATUS_STYLES[status].label}
  </span>
);
