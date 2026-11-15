import { z } from "zod";
import { buildToolResult } from "../buildToolResult.ts";
import { LEDGER_MAX_PAGE_SIZE, TOOL_NAMES } from "../constants.ts";
import { buildReportDateInput } from "./reportInputSchemas.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

const inputSchema = {
  accountId: z.uuid().describe("The account's id, from list_accounts"),
  from: buildReportDateInput(
    "First day, YYYY-MM-DD; leave out for the 1st of this month (the opening balance covers everything before)"
  ),
  to: buildReportDateInput("Last day, YYYY-MM-DD; leave out for today"),
  page: z.number().int().positive().optional().describe("Page number, from 1"),
  pageSize: z.number().int().positive().max(LEDGER_MAX_PAGE_SIZE).optional().describe("Lines per page"),
};

export const registerGetAccountLedgerTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.getAccountLedger,
    {
      title: "Account ledger",
      description:
        "One account's posted lines in a period, oldest first, each with the account's balance after it, plus the opening and closing balance in SEK. Use it for an account's history or its balance on a date.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ accountId, ...search }) =>
      runTool({ toolName: TOOL_NAMES.getAccountLedger, logger }, async () => {
        const accountLedger = await apiClient.getAccountLedger(accountId, search);

        return buildToolResult(
          `${accountLedger.account.code} ${accountLedger.account.name}: opening ${accountLedger.openingBalance}, closing ${accountLedger.closingBalance} ${accountLedger.currency}; ${accountLedger.total} lines.`,
          accountLedger
        );
      })
  );
};
