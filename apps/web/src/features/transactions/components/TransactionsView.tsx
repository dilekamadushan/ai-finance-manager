import { useMemo } from "react";
import { Link } from "react-router";
import type { Account } from "@spiich/shared";
import { useAccounts } from "@/api/accounts/useAccounts.ts";
import { ApiError } from "@/api/http/ApiError.ts";
import { useTransactions } from "@/api/transactions/useTransactions.ts";
import { EmptyState } from "@/components/common/EmptyState.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { useTransactionFilters } from "../hooks/useTransactionFilters.ts";
import { Pagination } from "./Pagination.tsx";
import { TransactionDetail } from "./TransactionDetail.tsx";
import { TransactionFilters } from "./TransactionFilters.tsx";
import { TransactionsTable } from "./TransactionsTable.tsx";
import { TransactionsTableSkeleton } from "./TransactionsTableSkeleton.tsx";

const EMPTY_ACCOUNTS: Account[] = [];

export const TransactionsView = () => {
  const { params, selectedId, setFilter } = useTransactionFilters();
  const transactions = useTransactions(params);
  const accounts = useAccounts();
  const accountsById = useMemo(
    () => new Map((accounts.data ?? EMPTY_ACCOUNTS).map((account) => [account.id, account])),
    [accounts.data]
  );
  const selected = transactions.data?.items.find((item) => item.id === selectedId) ?? null;
  const hasFilters = params.search !== "" || params.status !== "all";
  const requestId = transactions.error instanceof ApiError ? transactions.error.requestId : null;

  return (
    <div className="flex flex-col gap-5">
      <TransactionFilters params={params} onChange={setFilter} />
      <div className="flex flex-wrap items-start gap-5">
        <section
          aria-label="Results"
          aria-busy={transactions.isFetching}
          className="min-w-0 flex-[2_1_560px] overflow-hidden rounded-2xl border border-border bg-surface"
        >
          {transactions.isPending ? <TransactionsTableSkeleton /> : null}
          {transactions.isError ? (
            <ErrorState
              title="Couldn't load transactions"
              description={`Check your connection and try again.${requestId ? ` Request ID: ${requestId}` : ""}`}
              onRetry={() => void transactions.refetch()}
            />
          ) : null}
          {transactions.data && transactions.data.total === 0 ? (
            hasFilters ? (
              <EmptyState
                title="No transactions match"
                description="Try a different search or status."
                actions={
                  <Button variant="secondary" onClick={() => setFilter("status", "")}>
                    Clear status filter
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No transactions yet"
                description="Describe one in plain English, or fill in the form yourself."
                actions={
                  <Button asChild>
                    <Link to="/entries/new">New entry</Link>
                  </Button>
                }
              />
            )
          ) : null}
          {transactions.data && transactions.data.total > 0 ? (
            <>
              <TransactionsTable
                items={transactions.data.items}
                accountsById={accountsById}
                selectedId={selectedId}
                onSelect={(id) => setFilter("selected", id)}
              />
              <Pagination
                page={transactions.data.page}
                pageSize={transactions.data.pageSize}
                total={transactions.data.total}
                onPageChange={(page) => setFilter("page", String(page))}
              />
            </>
          ) : null}
        </section>
        {selected ? (
          <div className="min-w-0 flex-[1_1_340px]">
            <TransactionDetail entry={selected} accountsById={accountsById} onClose={() => setFilter("selected", "")} />
          </div>
        ) : null}
      </div>
    </div>
  );
};
