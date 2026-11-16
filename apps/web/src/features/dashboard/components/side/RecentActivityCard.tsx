import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { entryQueries } from "@/api/entries/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { StatusBadge } from "@/components/common/StatusBadge.tsx";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import { RECENT_ENTRY_COUNT, TRANSACTIONS_PATH } from "../../constants.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";

/** The newest entries; each opens in Transactions. */
export const RecentActivityCard = () => {
  const { data: entryPage, isPending, isError } = useQuery(entryQueries.recent(RECENT_ENTRY_COUNT));

  return (
    <DashboardCard
      title="Recent activity"
      aside={
        <Link to={TRANSACTIONS_PATH} className="text-sm font-medium text-link">
          All →
        </Link>
      }
    >
      <CardStatus label="recent entries" isPending={isPending} isError={isError}>
        {entryPage?.items.length === 0 ? <p className="text-sm text-text-muted">No entries yet.</p> : null}
        <ul className="flex flex-col">
          {entryPage?.items.map((entry) => (
            <li key={entry.id}>
              <Link
                to={`${TRANSACTIONS_PATH}?selected=${entry.id}`}
                className="flex min-h-11 items-center justify-between gap-3 border-t border-surface-muted py-1.5 text-sm hover:bg-surface-muted"
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{entry.description}</span>
                  <span className="text-xs text-text-muted">{formatEntryDate(entry.date)}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <Money amount={entry.total} currency={entry.currency} />
                  <StatusBadge status={entry.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </CardStatus>
    </DashboardCard>
  );
};
