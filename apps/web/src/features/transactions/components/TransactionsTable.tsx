import { Money } from "@/components/common/Money.tsx";
import { StatusBadge } from "@/components/common/StatusBadge.tsx";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import { summarizeLines } from "../utils/summarizeLines.ts";
import type { TransactionsTableProps } from "../types.ts";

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
            className={mergeClassNames(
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
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{item.description}</span>
                  {item.recurringTransactionId ? (
                    <span className="rounded-full bg-info-soft px-2 py-0.5 text-xs font-semibold text-info-text">
                      Recurring
                    </span>
                  ) : null}
                </span>
                <span className="text-xs text-text-muted">{summarizeLines(item.lines, accountsById)}</span>
              </button>
            </td>
            <td className="px-4 py-3 text-right">
              <Money amount={item.total} currency={item.currency} />
            </td>
            <td className="px-4 py-3">
              <StatusBadge status={item.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
