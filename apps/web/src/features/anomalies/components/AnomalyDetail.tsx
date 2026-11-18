import { AiIcon } from "@/components/common/AiIcon.tsx";
import { TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Money } from "@/components/common/Money.tsx";
import { buttonVariants } from "@/components/primitives/buttonVariants.ts";
import { Button } from "@/components/primitives/Button.tsx";
import { buildChatQuestionPath } from "@/features/agent-chat/index.ts";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import { ANOMALY_TYPE_LABELS, TRANSACTIONS_PATH } from "../constants.ts";
import type { AnomalyDetailProps } from "../types.ts";
import { DismissAnomalyForm } from "./DismissAnomalyForm.tsx";

/** Why it was flagged, the entries involved as the records show them, and what to do about it. */
export const AnomalyDetail = ({ anomaly }: AnomalyDetailProps) => {
  const [isDismissing, setIsDismissing] = useState(false);

  const entries = anomaly.relatedEntry ? [anomaly.entry, anomaly.relatedEntry] : [anomaly.entry];
  const question = `Why was ${anomaly.entry.number} flagged as ${ANOMALY_TYPE_LABELS[anomaly.type].toLowerCase()}?`;

  return (
    <div className="flex flex-col gap-4 px-4 pb-4">
      <div className="flex flex-col gap-1">
        <h4 className="text-xs font-semibold tracking-wide text-text-muted uppercase">Why</h4>
        <p className="text-sm">{anomaly.reason}</p>
        {anomaly.figuresChecked ? null : (
          <p className="flex items-center gap-1 text-xs text-accent-text">
            <TriangleAlert aria-hidden="true" className="size-4" />
            Some figures in this reason couldn&apos;t be checked against your records.
          </p>
        )}
      </div>
      <table className="w-full text-sm" aria-label="Entries involved">
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-t border-border">
              <td className="py-2 pr-3">
                <Link className="font-medium text-link" to={`${TRANSACTIONS_PATH}?selected=${entry.id}`}>
                  {entry.number}
                </Link>
              </td>
              <td className="py-2 pr-3 whitespace-nowrap">{formatEntryDate(entry.date)}</td>
              <td className="py-2 pr-3">{entry.description}</td>
              <td className="py-2 text-right">
                <Money amount={entry.total} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {isDismissing ? (
        <DismissAnomalyForm anomalyId={anomaly.id} onCancel={() => setIsDismissing(false)} />
      ) : (
        <div className="flex flex-wrap gap-2">
          <Link
            className={buttonVariants({ variant: "secondary", size: "sm" })}
            to={`${TRANSACTIONS_PATH}?selected=${anomaly.entry.id}`}
          >
            Open entry
          </Link>
          <Link className={buttonVariants({ variant: "secondary", size: "sm" })} to={buildChatQuestionPath(question)}>
            <AiIcon className="text-accent-text" />
            Ask AI about this
          </Link>
          <Button variant="ghost" size="sm" onClick={() => setIsDismissing(true)}>
            Not an anomaly
          </Button>
        </div>
      )}
    </div>
  );
};
