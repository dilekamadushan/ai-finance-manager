import { useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router";
import { accountQueries } from "@/api/accounts/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { recurringTransactionQueries } from "@/api/recurringTransactions/index.ts";
import { Breadcrumbs } from "@/components/common/Breadcrumbs.tsx";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { EDITOR_SKELETON_ROWS, RECURRING_PATH } from "../../constants.ts";
import { PauseResumeRecurringTransaction } from "../list/PauseResumeRecurringTransaction.tsx";
import { RecurringForm } from "./RecurringForm.tsx";

/** Adds a recurring transaction or edits one, on its own page. */
export const RecurringEditor = () => {
  const { recurringTransactionId } = useParams();
  const navigate = useNavigate();
  const recurringTransactionsQuery = useQuery(recurringTransactionQueries.list());
  const accountsQuery = useQuery(accountQueries.list());

  const recurringTransaction =
    recurringTransactionsQuery.data?.find((candidate) => candidate.id === recurringTransactionId) ?? null;
  const title = recurringTransactionId
    ? (recurringTransaction?.description ?? "Recurring transaction")
    : "Add recurring transaction";
  const isPending = recurringTransactionsQuery.isPending || accountsQuery.isPending;
  const loadError = recurringTransactionsQuery.error ?? accountsQuery.error;

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumbs crumbs={[{ label: "Recurring", to: RECURRING_PATH }, { label: title }]} />
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        {recurringTransaction ? <PauseResumeRecurringTransaction recurringTransaction={recurringTransaction} /> : null}
      </header>
      <section className="rounded-2xl border border-border bg-surface p-6">
        {isPending ? (
          <DelayedContent>
            <SkeletonLayout label="Loading the form" rows={EDITOR_SKELETON_ROWS} />
          </DelayedContent>
        ) : null}
        {loadError ? <ErrorState title="Couldn't load the form" description={getErrorMessage(loadError)} /> : null}
        {!isPending && !loadError && recurringTransactionId && !recurringTransaction ? (
          <ErrorState
            title="Recurring transaction not found"
            description="It may belong to someone else, or the link is wrong."
          />
        ) : null}
        {!isPending && !loadError && (!recurringTransactionId || recurringTransaction) ? (
          <RecurringForm
            key={recurringTransaction?.id ?? "new"}
            recurringTransaction={recurringTransaction}
            accounts={accountsQuery.data ?? []}
            onSaved={() => void navigate(RECURRING_PATH)}
          />
        ) : null}
      </section>
    </div>
  );
};
