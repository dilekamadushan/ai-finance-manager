import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { buildReportDateInput } from "./reportInputSchemas.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

const inputSchema = { asOf: buildReportDateInput("The day to report, YYYY-MM-DD; leave out for today") };

export const registerGetBalanceSheetTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.getBalanceSheet,
    {
      title: "Balance sheet",
      description:
        "What the business owns (assets), owes (liabilities) and its equity on a date, in SEK; profit not yet closed is shown as current earnings. Use it for cash, debts and what the business is worth.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    (query) =>
      runTool({ toolName: TOOL_NAMES.getBalanceSheet, logger }, async () => {
        const balanceSheet = await apiClient.getBalanceSheet(query);

        return buildToolResult(
          `Balance sheet on ${balanceSheet.asOf}: assets ${balanceSheet.assets.total}, liabilities ${balanceSheet.liabilities.total}, equity ${balanceSheet.totalEquity} ${balanceSheet.currency}.`,
          balanceSheet
        );
      })
  );
};
