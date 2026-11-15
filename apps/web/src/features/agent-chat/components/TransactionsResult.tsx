import { Link } from "react-router";
import { Money } from "@/components/common/Money.tsx";
import { StatusBadge } from "@/components/common/StatusBadge.tsx";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import type { TransactionsResultProps } from "../types.ts";

/** The entries a search found, straight from the API; each opens in Transactions. */
export const TransactionsResult = ({ result }: TransactionsResultProps) => (
  <div className="overflow-hidden rounded-lg border border-border bg-surface text-xs text-text">
    <ul aria-label="Entries found">
      {result.entries.map((entry) => (
        <li key={entry.id} className="border-b border-border last:border-b-0">
          <Link
            to={`/transactions?selected=${entry.id}`}
            className="flex items-center gap-3 px-3 py-2 hover:bg-surface-muted"
          >
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{entry.description}</span>
              <span className="text-text-muted">
                {entry.number} · {formatEntryDate(entry.date)}
              </span>
            </span>
            <Money amount={entry.total} currency={entry.currency} />
            {entry.status === "draft" ? <StatusBadge status={entry.status} /> : null}
          </Link>
        </li>
      ))}
    </ul>
    {result.total > result.entries.length ? (
      <p className="border-t border-border px-3 py-2 text-text-muted">
        Showing {result.entries.length} of {result.total} entries.
      </p>
    ) : null}
  </div>
);
