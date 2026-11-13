import type { Account } from "@spiich/shared";
import { AlertTriangle, X } from "lucide-react";
import type { TransactionListItem } from "@/api/transactions/types.ts";
import { Money } from "@/components/common/Money.tsx";
import { StatusBadge } from "@/components/common/StatusBadge.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { formatEntryDate } from "../formatEntryDate.ts";

type TransactionDetailProps = {
  entry: TransactionListItem;
  accountsById: Map<string, Account>;
  onClose: () => void;
};

export const TransactionDetail = ({ entry, accountsById, onClose }: TransactionDetailProps) => (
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
    {entry.anomalyNote ? (
      <p className="flex gap-2.5 rounded-lg bg-accent-soft p-3 text-sm text-accent-text">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        <span>
          <b>Needs a look.</b> {entry.anomalyNote}
        </span>
      </p>
    ) : null}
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
              <td className="py-2.5">{account ? `${account.code} · ${account.name}` : line.accountId}</td>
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
    {entry.currency !== "USD" ? (
      <p className="text-xs text-text-muted">
        Exchange rate used: 1 {entry.currency} = {entry.exchangeRate} USD
      </p>
    ) : null}
    <p className="text-xs text-text-muted">Posted entries can't be edited. Reversing creates a new, opposite entry.</p>
  </aside>
);
