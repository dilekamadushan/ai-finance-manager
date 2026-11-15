import { Link } from "react-router";
import { Money } from "@/components/common/Money.tsx";
import { formatEntryDate } from "@/lib/dates/formatEntryDate.ts";
import type { AccountLedgerTableProps } from "../../types.ts";

/** Opening balance, each posted line with the balance after it, and the closing balance. */
export const AccountLedgerTable = ({ report }: AccountLedgerTableProps) => (
  <table aria-label={`Ledger for ${report.account.code} ${report.account.name}`} className="w-full border-collapse">
    <thead>
      <tr className="border-b border-border text-left text-xs tracking-wide text-text-muted uppercase">
        <th className="py-2 pr-4 font-medium">Date</th>
        <th className="py-2 pr-4 font-medium">Entry</th>
        <th className="py-2 pr-4 font-medium">Description</th>
        <th className="py-2 pr-4 text-right font-medium">Debit</th>
        <th className="py-2 pr-4 text-right font-medium">Credit</th>
        <th className="py-2 text-right font-medium">Balance</th>
      </tr>
    </thead>
    <tbody>
      <tr className="border-b border-border text-text-muted">
        <td colSpan={5} className="py-1.5 pr-4">
          Opening balance
        </td>
        <td className="py-1.5 text-right">
          <Money amount={report.openingBalance} />
        </td>
      </tr>
      {report.lines.map((line, index) => (
        <tr key={`${line.entryId}-${index}`} className="border-b border-border">
          <td className="py-1.5 pr-4 whitespace-nowrap">{formatEntryDate(line.date)}</td>
          <td className="py-1.5 pr-4 whitespace-nowrap">
            <Link to={`/transactions?selected=${line.entryId}`} className="hover:underline hover:underline-offset-2">
              {line.entryNumber}
            </Link>
          </td>
          <td className="py-1.5 pr-4">{line.description}</td>
          <td className="py-1.5 pr-4 text-right">{line.side === "debit" ? <Money amount={line.amount} /> : null}</td>
          <td className="py-1.5 pr-4 text-right">{line.side === "credit" ? <Money amount={line.amount} /> : null}</td>
          <td className="py-1.5 text-right">
            <Money amount={line.balance} />
          </td>
        </tr>
      ))}
    </tbody>
    <tfoot>
      <tr className="border-t-2 border-border font-semibold">
        <th colSpan={5} scope="row" className="py-2 pr-4 text-left">
          Closing balance
        </th>
        <td className="py-2 text-right">
          <Money amount={report.closingBalance} />
        </td>
      </tr>
    </tfoot>
  </table>
);
