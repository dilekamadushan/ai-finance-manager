import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

export const registerListRecurringTransactionsTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.listRecurringTransactions,
    {
      title: "List recurring transactions",
      description:
        "The user's recurring transactions: description, lines (account ids, debit or credit, amounts), frequency " +
        "(weekly, monthly, yearly), start and end date, next run date and status (active, paused, finished). Each run " +
        "saves a draft entry for the user to post, so a repeat that matches one of these is expected.",
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    () =>
      runTool({ toolName: TOOL_NAMES.listRecurringTransactions, logger }, async () => {
        const recurringTransactions = await apiClient.listRecurringTransactions();

        return buildToolResult(`${recurringTransactions.length} recurring transactions.`, { recurringTransactions });
      })
  );
};
