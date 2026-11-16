import type { AgentResult } from "@spiich/shared";
import { REPORT_RESULT_KINDS, SEARCH_TRANSACTIONS_TOOL } from "../agents/accounting/tools/constants.ts";
import { readReportResult } from "./readReportResult.ts";
import { readTransactionsResult } from "./readTransactionsResult.ts";

export const readToolResult = (toolName: string, result: unknown): AgentResult | null => {
  if (toolName === SEARCH_TRANSACTIONS_TOOL) return readTransactionsResult(result);

  const reportKind = REPORT_RESULT_KINDS[toolName];

  return reportKind ? readReportResult(reportKind, result) : null;
};
