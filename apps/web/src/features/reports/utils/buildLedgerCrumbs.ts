import { REPORT_PATHS, VIA_REPORTS } from "../constants.ts";
import type { LedgerCrumbsInput } from "../types.ts";
import { buildReportPath } from "./buildReportPath.ts";

/** Reports › the report the ledger was opened from (with its dates) › the account. */
export const buildLedgerCrumbs = ({ search, accountLabel }: LedgerCrumbsInput) => {
  const reportsCrumb = { label: "Reports", to: REPORT_PATHS.overview };
  const accountCrumb = { label: accountLabel };

  if (!search.via) return [reportsCrumb, accountCrumb];

  const viaReport = VIA_REPORTS[search.via];
  const viaQuery = search.via === "income-statement" ? { from: search.from, to: search.to } : { asOf: search.to };

  return [reportsCrumb, { label: viaReport.label, to: buildReportPath(viaReport.path, viaQuery) }, accountCrumb];
};
