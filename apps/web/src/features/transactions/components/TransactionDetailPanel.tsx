import { useQuery } from "@tanstack/react-query";
import { entryQueries } from "@/api/entries/entryQueries.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { DETAIL_SKELETON_ROWS } from "../constants.ts";
import type { TransactionDetailPanelProps } from "../types.ts";
import { TransactionDetail } from "./TransactionDetail.tsx";

const PANEL_CLASS_NAME = "rounded-2xl border border-border bg-surface";

/** Loads the selected entry by id, so the panel also works for entries that aren't on the current page. */
export const TransactionDetailPanel = ({ entryId, accountsById, onSelect, onClose }: TransactionDetailPanelProps) => {
  const { data: entry, isPending, isError, error, refetch } = useQuery(entryQueries.detail(entryId));

  if (isPending) {
    return (
      <DelayedContent>
        <SkeletonLayout label="Loading entry" rows={DETAIL_SKELETON_ROWS} className={`${PANEL_CLASS_NAME} p-6`} />
      </DelayedContent>
    );
  }

  if (isError) {
    return (
      <div className={PANEL_CLASS_NAME}>
        <ErrorState
          title="Couldn't load this entry"
          description={getErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return <TransactionDetail entry={entry} accountsById={accountsById} onSelect={onSelect} onClose={onClose} />;
};
