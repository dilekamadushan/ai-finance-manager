import { Link } from "react-router";
import { buildRecurringTransactionPath } from "@/features/recurring-transactions/index.ts";
import { X } from "lucide-react";
import { BASE_CURRENCY } from "@spiich/shared";
import { AccountName } from "@/components/common/AccountName.tsx";
import { Money } from "@/components/common/Money.tsx";
import { StatusBadge } from "@/components/common/StatusBadge.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import type { TransactionDetailProps } from "../types.ts";
import { EntryActions } from "./EntryActions.tsx";

export const TransactionDetail = ({ entry, accountsById, onSelect, onClose }: TransactionDetailProps) => {
  const { reversesId, reversedById, recurringTransactionId } = entry;

  return (
    <aside aria-label="Entry details" className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm text-text-muted">
            {entry.number} · {formatEntryDate(entry.date)}
          </span>
          <h2 className="font-display text-xl font-bold">{entry.description}</h2>
        </div>
        <Button variant="ghost" size="icon" aria-label="Close details" onClick={onClose}>
          <X aria-hidden="true" className="size-5" />
        </Button>
      </div>
      <StatusBadge status={entry.status} />
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs tracking-wide text-text-muted uppercase">
            <th className="py-2 font-medium">Account</th>
            <th className="py-2 text-right font-medium">Debit</th>
            <th className="py-2 text-right font-medium">Credit</th>
          </tr>
        </thead>
        <tbody>
          {entry.lines.map((line, index) => {
            const account = accountsById.get(line.accountId);

            return (
              <tr key={index} className="border-b border-border last:border-b-0">
                <td className="py-2.5">
                  {account ? (
                    <AccountName code={account.code} name={account.name} type={account.type} />
                  ) : (
                    line.accountId
                  )}
                </td>
                <td className="py-2.5 text-right">
                  {line.side === "debit" ? <Money amount={line.amount} currency={entry.currency} /> : "—"}
                </td>
                <td className="py-2.5 text-right">
                  {line.side === "credit" ? <Money amount={line.amount} currency={entry.currency} /> : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {entry.currency !== BASE_CURRENCY ? (
        <p className="text-xs text-text-muted">
          Exchange rate used: 1 {entry.currency} = {entry.exchangeRate} {BASE_CURRENCY}
        </p>
      ) : null}
      {recurringTransactionId ? (
        <Link
          to={buildRecurringTransactionPath(recurringTransactionId)}
          className="self-start text-sm font-medium text-link"
        >
          Saved by a recurring transaction · view it
        </Link>
      ) : null}
      {reversesId ? (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => onSelect(reversesId)}>
          Reverses an earlier entry · view it
        </Button>
      ) : null}
      {reversedById ? (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => onSelect(reversedById)}>
          Reversed by a later entry · view it
        </Button>
      ) : null}
      <EntryActions entry={entry} onSelect={onSelect} />
      <p className="text-xs text-text-muted">
        {entry.status === "draft"
          ? "Drafts don't affect your balances until they're posted."
          : "Posted entries can't be edited. Reversing posts a new, opposite entry."}
      </p>
    </aside>
  );
};
