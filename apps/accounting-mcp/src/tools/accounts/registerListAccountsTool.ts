import { buildToolResult } from "../buildToolResult.ts";
import { TOOL_NAMES } from "../constants.ts";
import { runTool } from "../runTool.ts";
import type { RegisterTool } from "../types.ts";

export const registerListAccountsTool: RegisterTool = (server, { apiClient, logger }) => {
  server.registerTool(
    TOOL_NAMES.listAccounts,
    {
      title: "List accounts",
      description:
        "The user's chart of accounts: id, code, name, type (asset, liability, equity, revenue, expense), currency " +
        "and whether it is archived. Use the ids in create_draft_entry; never use archived accounts.",
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    () =>
      runTool({ toolName: TOOL_NAMES.listAccounts, logger }, async () => {
        const accounts = await apiClient.listAccounts();

        return buildToolResult(`${accounts.length} accounts.`, { accounts });
      })
  );
};
