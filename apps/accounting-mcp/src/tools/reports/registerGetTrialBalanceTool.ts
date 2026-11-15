import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { buildReportDateInput } from "./reportInputSchemas.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

const inputSchema = { asOf: buildReportDateInput("The day to report, YYYY-MM-DD; leave out for today") };

export const registerGetTrialBalanceTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.getTrialBalance,
    {
      title: "Trial balance",
      description:
        "Every account's balance on a date, in debit and credit columns, in SEK. Use it to check that debits equal credits, or for one account's balance on a date.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    (query) =>
      runTool({ toolName: TOOL_NAMES.getTrialBalance, logger }, async () => {
        const trialBalance = await apiClient.getTrialBalance(query);

        return buildToolResult(
          `Trial balance on ${trialBalance.asOf}: debits ${trialBalance.totalDebits}, credits ${trialBalance.totalCredits} ${trialBalance.currency}.`,
          trialBalance
        );
      })
  );
};
