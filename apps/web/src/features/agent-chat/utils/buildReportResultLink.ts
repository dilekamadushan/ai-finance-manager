import { REPORT_PATHS, buildLedgerPath, buildReportPath } from "@/features/reports/index.ts";
import type { ReportResultProps } from "../types.ts";

/** The Reports page that shows the same report the chat showed. */
export const buildReportResultLink = (result: ReportResultProps["result"]) => {
  if (result.kind === "trialBalance") return buildReportPath(REPORT_PATHS.trialBalance, { asOf: result.report.asOf });

  if (result.kind === "incomeStatement") {
    return buildReportPath(REPORT_PATHS.incomeStatement, { from: result.report.from, to: result.report.to });
  }

  if (result.kind === "balanceSheet") return buildReportPath(REPORT_PATHS.balanceSheet, { asOf: result.report.asOf });

  return buildLedgerPath(result.report.account.accountId, {
    from: result.report.from,
    to: result.report.to,
  });
};
