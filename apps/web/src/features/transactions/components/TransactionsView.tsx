import { useMemo } from "react";
import type { Account } from "@spiich/shared";
import { useQuery } from "@tanstack/react-query";
import { accountQueries } from "@/api/accounts/accountQueries.ts";
import { entryQueries } from "@/api/entries/entryQueries.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { Pagination } from "@/components/common/Pagination.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { TABLE_SKELETON_ROWS } from "../constants.ts";
import { useTransactionFilters } from "../hooks/useTransactionFilters.ts";
import { TransactionDetailPanel } from "./TransactionDetailPanel.tsx";
import { TransactionFilters } from "./TransactionFilters.tsx";
import { TransactionsEmptyState } from "./TransactionsEmptyState.tsx";
import { TransactionsTable } from "./TransactionsTable.tsx";

const EMPTY_ACCOUNTS: Account[] = [];

export const TransactionsView = () => {
  const { params, selectedId, setFilter, clearFilters } = useTransactionFilters();

  const {
    data: page,
    isPending,
    isPlaceholderData,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery(entryQueries.list(params));
  const { data: accounts } = useQuery(accountQueries.list());

  const accountsById = useMemo(
    () => new Map((accounts ?? EMPTY_ACCOUNTS).map((account) => [account.id, account])),
    [accounts]
  );

  const hasFilters = params.search !== "" || params.status !== "all";
  const skeleton = <SkeletonLayout label="Loading transactions" rows={TABLE_SKELETON_ROWS} className="p-4" />;
  const table = page ? (
    <TransactionsTable
      items={page.items}
      accountsById={accountsById}
      selectedId={selectedId}
      onSelect={(entryId) => setFilter("selected", entryId)}
    />
  ) : null;

  return (
    <div className="flex flex-col gap-5">
      <TransactionFilters params={params} onChange={setFilter} />
      <div className="flex flex-wrap items-start gap-5">
        <section
          aria-label="Results"
          aria-busy={isFetching}
          className="min-w-0 flex-[2_1_560px] overflow-hidden rounded-2xl border border-border bg-surface"
        >
          {isPending ? <DelayedContent>{skeleton}</DelayedContent> : null}
          {isError ? (
            <ErrorState
              title="Couldn't load transactions"
              description={getErrorMessage(error)}
              onRetry={() => void refetch()}
            />
          ) : null}
          {page && page.total === 0 ? (
            <TransactionsEmptyState hasFilters={hasFilters} onClearFilters={clearFilters} />
          ) : null}
          {page && page.total > 0 ? (
            <>
              {/* A new page or filter is loading: the old rows stay for a moment, then the skeleton. */}
              {isPlaceholderData ? <DelayedContent fallback={table}>{skeleton}</DelayedContent> : table}
              <Pagination
                page={params.page}
                pageSize={page.pageSize}
                total={page.total}
                onPageChange={(nextPage) => setFilter("page", String(nextPage))}
              />
            </>
          ) : null}
        </section>

        {selectedId ? (
          <div className="min-w-0 flex-[1_1_340px]">
            <TransactionDetailPanel
              entryId={selectedId}
              accountsById={accountsById}
              onSelect={(entryId) => setFilter("selected", entryId)}
              onClose={() => setFilter("selected", "")}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};
