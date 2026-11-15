import { z } from "zod";
import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

const inputSchema = { entryId: z.uuid().describe("The entry's id, from search_transactions") };

export const registerGetTransactionTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.getTransaction,
    {
      title: "Get transaction",
      description: "One journal entry with all its lines, status, and links to its reversal if it was reversed.",
      inputSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    ({ entryId }) =>
      runTool({ toolName: TOOL_NAMES.getTransaction, logger }, async () => {
        const entry = await apiClient.getEntry(entryId);

        return buildToolResult(`${entry.number}: ${entry.description} (${entry.status}).`, entry);
      })
  );
};
