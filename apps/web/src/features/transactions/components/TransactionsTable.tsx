import type { Account } from "@spiich/shared";
import type { TransactionListItem } from "@/api/transactions/types.ts";
import { Money } from "@/components/common/Money.tsx";
import { StatusBadge } from "@/components/common/StatusBadge.tsx";
import { cn } from "@/lib/cn.ts";
import { formatEntryDate } from "../formatEntryDate.ts";
import { summarizeLines } from "../summarizeLines.ts";

type TransactionsTableProps = {
  items: TransactionListItem[];
  accountsById: Map<string, Account>;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export const TransactionsTable = ({ items, accountsById, selectedId, onSelect }: TransactionsTableProps) => (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse text-sm">
      <thead>
        <tr className="border-b border-border text-left text-xs tracking-wide text-text-muted uppercase">
          <th className="px-4 py-3 font-medium">Date</th>
          <th className="px-4 py-3 font-medium">Entry</th>
          <th className="px-4 py-3 font-medium">Description</th>
          <th className="px-4 py-3 text-right font-medium">Amount</th>
          <th className="px-4 py-3 font-medium">Status</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={cn(
              "cursor-pointer border-b border-border last:border-b-0 hover:bg-surface-muted",
              item.id === selectedId && "bg-info-soft/60"
            )}
          >
            <td className="px-4 py-3 whitespace-nowrap">{formatEntryDate(item.date)}</td>
            <td className="px-4 py-3 whitespace-nowrap text-text-muted">{item.number}</td>
            <td className="px-4 py-3">
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={item.id === selectedId ? "true" : undefined}
                className="flex cursor-pointer flex-col gap-0.5 text-left"
              >
                <span className="font-medium">{item.description}</span>
                <span className="text-xs text-text-muted">{summarizeLines(item.lines, accountsById)}</span>
              </button>
            </td>
            <td className="px-4 py-3 text-right">
              <Money amount={item.amount} currency={item.currency} />
            </td>
            <td className="px-4 py-3">
              <StatusBadge status={item.anomalyNote ? "flagged" : item.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
