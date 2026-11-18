import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link } from "react-router";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { recurringTransactionQueries } from "@/api/recurringTransactions/index.ts";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { LIST_SKELETON_ROWS, NEW_RECURRING_TRANSACTION_PATH, TRANSACTIONS_DRAFTS_PATH } from "../constants.ts";
import { RecurringTable } from "./list/RecurringTable.tsx";

/** Recurring transactions: each run saves a draft to post from Transactions; nothing is posted on its own. */
export const RecurringView = () => {
  const {
    data: recurringTransactions,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery(recurringTransactionQueries.list());

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Recurring"
        description={
          <>
            Transactions that repeat. Each run saves a draft for you to check and post in{" "}
            <Link to={TRANSACTIONS_DRAFTS_PATH} className="font-medium text-link">
              Transactions → Drafts
            </Link>
            .
          </>
        }
        actions={
          <Button asChild>
            <Link to={NEW_RECURRING_TRANSACTION_PATH}>
              <Plus aria-hidden="true" className="size-4" />
              Add recurring transaction
            </Link>
          </Button>
        }
      />
      <section
        aria-label="Recurring transactions"
        className="overflow-hidden rounded-2xl border border-border bg-surface"
      >
        {isPending ? (
          <DelayedContent>
            <SkeletonLayout label="Loading recurring transactions" rows={LIST_SKELETON_ROWS} className="p-4" />
          </DelayedContent>
        ) : null}
        {isError ? (
          <ErrorState
            title="Couldn't load recurring transactions"
            description={getErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        ) : null}
        {recurringTransactions?.length === 0 ? (
          <p className="p-6 text-sm text-text-muted">
            No recurring transactions yet. Add rent, salaries or a subscription.
          </p>
        ) : null}
        {recurringTransactions && recurringTransactions.length > 0 ? (
          <RecurringTable recurringTransactions={recurringTransactions} />
        ) : null}
      </section>
    </div>
  );
};
