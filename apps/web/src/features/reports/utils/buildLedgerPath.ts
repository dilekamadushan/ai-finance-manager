import { REPORT_PATHS } from "../constants.ts";
import type { ReportQuery } from "../types.ts";
import { buildReportPath } from "./buildReportPath.ts";

export const buildLedgerPath = (accountId: string, query: ReportQuery = {}) =>
  buildReportPath(`${REPORT_PATHS.ledger}/${accountId}`, query);
