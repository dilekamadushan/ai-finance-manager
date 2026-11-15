import { Money } from "@/components/common/Money.tsx";
import type { BalanceSheetTableProps } from "../../types.ts";
import { BalanceCheck } from "../table/BalanceCheck.tsx";
import { ReportSectionRows } from "../table/ReportSectionRows.tsx";
import { TotalRow } from "../table/TotalRow.tsx";

export const BalanceSheetTable = ({ report, ledgerQuery, showBalanceCheck = true }: BalanceSheetTableProps) => (
  <>
    <table aria-label="Balance sheet" className="w-full border-collapse">
      <tbody>
        <ReportSectionRows title="Assets" section={report.assets} ledgerQuery={ledgerQuery} />
        <ReportSectionRows title="Liabilities" section={report.liabilities} ledgerQuery={ledgerQuery} />
        <ReportSectionRows title="Equity" section={report.equity} ledgerQuery={ledgerQuery} />
        <tr>
          <td className="py-1.5 pr-4">Current earnings (profit not yet closed)</td>
          <td className="py-1.5 text-right">
            <Money amount={report.currentEarnings} />
          </td>
        </tr>
        <TotalRow label="Total equity with current earnings" amount={report.totalEquity} />
        <TotalRow label="Total liabilities and equity" amount={report.totalLiabilitiesAndEquity} emphasis />
      </tbody>
    </table>
    {showBalanceCheck ? <BalanceCheck difference={report.difference} /> : null}
  </>
);
