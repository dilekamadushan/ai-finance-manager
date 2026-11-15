import { Link } from "react-router";
import {
  AccountLedgerTable,
  BalanceSheetTable,
  IncomeStatementTable,
  REPORT_TITLES,
  TrialBalanceTable,
  formatReportPeriod,
} from "@/features/reports/index.ts";
import type { ReportResultProps } from "../types.ts";
import { buildReportResultLink } from "../utils/buildReportResultLink.ts";

/** A report a tool returned, drawn with the Reports page's own table; the figures are the API's. */
export const ReportResult = ({ result }: ReportResultProps) => (
  <div className="flex flex-col gap-2 overflow-x-auto rounded-lg border border-border bg-surface p-3 text-xs text-text">
    <p className="font-semibold">
      {REPORT_TITLES[result.kind]} · {formatReportPeriod(result.report)}
    </p>
    {result.kind === "trialBalance" ? <TrialBalanceTable report={result.report} /> : null}
    {result.kind === "incomeStatement" ? <IncomeStatementTable report={result.report} /> : null}
    {result.kind === "balanceSheet" ? <BalanceSheetTable report={result.report} /> : null}
    {result.kind === "accountLedger" ? <AccountLedgerTable report={result.report} /> : null}
    <Link to={buildReportResultLink(result)} className="self-start underline underline-offset-2">
      Open in Reports
    </Link>
  </div>
);
