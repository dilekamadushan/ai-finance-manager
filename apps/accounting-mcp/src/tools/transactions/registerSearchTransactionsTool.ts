import { ENTRY_STATUS_FILTERS } from "@spiich/shared";
import { z } from "zod";
import { buildDateInput } from "../buildDateInput.ts";
import { buildToolResult } from "../buildToolResult.ts";
import { SEARCH_MAX_PAGE_SIZE, TOOL_NAMES } from "../constants.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

const inputSchema = {
  search: z
    .string()
    .optional()
    .describe("Words in the description (e.g. 'Acme', 'rent'), or an entry number like 1016"),
  status: z.enum(ENTRY_STATUS_FILTERS).optional().describe("'draft', 'posted' or 'all' (default)"),
  from: buildDateInput("First entry date, YYYY-MM-DD; leave out for no start"),
  to: buildDateInput("Last entry date, YYYY-MM-DD; leave out for no end"),
  page: z.number().int().positive().optional().describe("Page number, from 1"),
  pageSize: z.number().int().positive().max(SEARCH_MAX_PAGE_SIZE).optional().describe("Entries per page"),
};

export const registerSearchTransactionsTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.searchTransactions,
    {
      title: "Search transactions",
      description:
        "Journal entries, newest first, with their lines (account id, debit or credit, amount) and totals. " +
        "Use it to find transactions by description, counterparty, entry number or a date range, and to check for duplicates.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    (search) =>
      runTool({ toolName: TOOL_NAMES.searchTransactions, logger }, async () => {
        const page = await apiClient.searchEntries(search);

        return buildToolResult(`${page.total} entries found; showing ${page.items.length} (page ${page.page}).`, page);
      })
  );
};
