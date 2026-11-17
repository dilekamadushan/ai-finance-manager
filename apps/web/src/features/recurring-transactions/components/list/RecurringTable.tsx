import { Link } from "react-router";
import { Money } from "@/components/common/Money.tsx";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { FREQUENCY_LABELS, STATUS_STYLES } from "../../constants.ts";
import type { RecurringTableProps } from "../../types.ts";
import { buildRecurringTransactionPath } from "../../utils/buildRecurringTransactionPath.ts";
import { PauseResumeRecurringTransaction } from "./PauseResumeRecurringTransaction.tsx";

/** Each recurring transaction: what it is, how much, how often, its next draft, and pause or resume it. */
export const RecurringTable = ({ recurringTransactions }: RecurringTableProps) => (
  <table className="w-full text-sm">
    <thead>
      <tr className="text-left text-xs font-medium tracking-wide text-text-muted uppercase">
        <th className="px-4 py-3">Description</th>
        <th className="px-4 py-3 text-right">Amount</th>
        <th className="px-4 py-3">Repeats</th>
        <th className="px-4 py-3">Next draft</th>
        <th className="px-4 py-3">Status</th>
        <th className="px-4 py-3">
          <span className="sr-only">Pause or resume</span>
        </th>
      </tr>
    </thead>
    <tbody>
      {recurringTransactions.map((recurringTransaction) => (
        <tr key={recurringTransaction.id} className="border-t border-border">
          <td className="px-4 py-2">
            <Link
              to={buildRecurringTransactionPath(recurringTransaction.id)}
              className="font-medium text-link hover:underline"
            >
              {recurringTransaction.description}
            </Link>
          </td>
          <td className="px-4 text-right">
            <Money amount={recurringTransaction.total} currency={recurringTransaction.currency} />
          </td>
          <td className="px-4">{FREQUENCY_LABELS[recurringTransaction.frequency]}</td>
          <td className="px-4 whitespace-nowrap text-text-muted">
            {recurringTransaction.nextRunDate && recurringTransaction.status === "active"
              ? formatEntryDate(recurringTransaction.nextRunDate)
              : "—"}
          </td>
          <td className="px-4">
            <span
              className={mergeClassNames(
                "rounded-full px-2 py-1 text-xs font-semibold",
                STATUS_STYLES[recurringTransaction.status].className
              )}
            >
              {STATUS_STYLES[recurringTransaction.status].label}
            </span>
          </td>
          <td className="px-4 py-2 text-right">
            <PauseResumeRecurringTransaction recurringTransaction={recurringTransaction} />
          </td>
        </tr>
      ))}
    </tbody>
  </table>
);
