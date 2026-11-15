import type { IncomeStatementTableProps } from "../../types.ts";
import { ReportSectionRows } from "../table/ReportSectionRows.tsx";
import { TotalRow } from "../table/TotalRow.tsx";

export const IncomeStatementTable = ({ report, ledgerQuery }: IncomeStatementTableProps) => (
  <table aria-label="Income statement" className="w-full border-collapse">
    <tbody>
      <ReportSectionRows title="Revenue" section={report.revenue} ledgerQuery={ledgerQuery} />
      <ReportSectionRows title="Expenses" section={report.expenses} ledgerQuery={ledgerQuery} />
      <TotalRow label="Net income" amount={report.netIncome} emphasis />
    </tbody>
  </table>
);
