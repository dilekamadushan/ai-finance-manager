import Big from "big.js";
import { Money } from "@/components/common/Money.tsx";
import type { TrialBalanceTableProps } from "../../types.ts";
import { AccountLink } from "../table/AccountLink.tsx";
import { BalanceCheck } from "../table/BalanceCheck.tsx";
import { ReportAmount } from "../table/ReportAmount.tsx";

export const TrialBalanceTable = ({ report, ledgerQuery, showBalanceCheck = true }: TrialBalanceTableProps) => (
  <>
    <table aria-label="Trial balance" className="w-full border-collapse">
      <thead>
        <tr className="border-b border-border text-left text-xs tracking-wide text-text-muted uppercase">
          <th className="py-2 pr-4 font-medium">Account</th>
          <th className="py-2 pr-4 text-right font-medium">Debit</th>
          <th className="py-2 text-right font-medium">Credit</th>
        </tr>
      </thead>
      <tbody>
        {report.rows.map((row) => (
          <tr key={row.accountId} className="border-b border-border last:border-b-0">
            <td className="py-1.5 pr-4">
              <AccountLink account={row} ledgerQuery={ledgerQuery} />
            </td>
            <td className="py-1.5 pr-4 text-right">
              {Big(row.debit).eq(0) ? null : (
                <ReportAmount amount={row.debit} ownAmount={row.ownBalance} currency={row.currency} />
              )}
            </td>
            <td className="py-1.5 text-right">
              {Big(row.credit).eq(0) ? null : (
                <ReportAmount amount={row.credit} ownAmount={row.ownBalance} currency={row.currency} />
              )}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t-2 border-border font-semibold">
          <th scope="row" className="py-2 pr-4 text-left">
            Total
          </th>
          <td className="py-2 pr-4 text-right">
            <Money amount={report.totalDebits} />
          </td>
          <td className="py-2 text-right">
            <Money amount={report.totalCredits} />
          </td>
        </tr>
      </tfoot>
    </table>
    {showBalanceCheck ? <BalanceCheck difference={report.difference} /> : null}
  </>
);
