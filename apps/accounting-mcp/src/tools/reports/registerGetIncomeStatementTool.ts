import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { buildReportDateInput } from "./reportInputSchemas.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

const inputSchema = {
  from: buildReportDateInput("First day, YYYY-MM-DD; leave out for the 1st of this month"),
  to: buildReportDateInput("Last day, YYYY-MM-DD; leave out for today"),
};

export const registerGetIncomeStatementTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.getIncomeStatement,
    {
      title: "Income statement",
      description:
        "Revenue, expenses and net income for a period, with a total per account in SEK. Use it for totals: how much was spent on something, earned, or the profit for a month or the year.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    (query) =>
      runTool({ toolName: TOOL_NAMES.getIncomeStatement, logger }, async () => {
        const incomeStatement = await apiClient.getIncomeStatement(query);

        return buildToolResult(
          `Income statement ${incomeStatement.from} to ${incomeStatement.to}: revenue ${incomeStatement.revenue.total}, expenses ${incomeStatement.expenses.total}, net income ${incomeStatement.netIncome} ${incomeStatement.currency}.`,
          incomeStatement
        );
      })
  );
};
