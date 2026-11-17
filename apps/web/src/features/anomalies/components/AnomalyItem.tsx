import { useState } from "react";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import { ANOMALY_TYPE_LABELS } from "../constants.ts";
import type { AnomalyItemProps } from "../types.ts";
import { AnomalyDetail } from "./AnomalyDetail.tsx";
import { SeverityBadge } from "./SeverityBadge.tsx";

/** One alert in the list; it opens in place to show why it was flagged. */
export const AnomalyItem = ({ anomaly, isInitiallyOpen }: AnomalyItemProps) => {
  const [isOpen, setIsOpen] = useState(isInitiallyOpen);

  const detailId = `anomaly-${anomaly.id}`;

  return (
    <li className="border-t border-border first:border-t-0">
      <button
        type="button"
        className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-surface-muted"
        aria-expanded={isOpen}
        aria-controls={detailId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <SeverityBadge severity={anomaly.severity} />
        <span className="flex flex-1 flex-col">
          <span className="font-medium">{anomaly.title}</span>
          <span className="text-xs text-text-muted">
            {ANOMALY_TYPE_LABELS[anomaly.type]} · {anomaly.entry.number} · {formatEntryDate(anomaly.entry.date)}
          </span>
        </span>
      </button>
      {isOpen ? (
        <div id={detailId}>
          <AnomalyDetail anomaly={anomaly} />
        </div>
      ) : null}
    </li>
  );
};
