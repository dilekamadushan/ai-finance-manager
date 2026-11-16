import { describe, expect, it } from "vitest";
import { selectTools } from "../../../../src/agents/shared/tools/selectTools.ts";
import type { McpTools } from "../../../../src/agents/shared/tools/types.ts";

const TOOLS = { list_accounts: {}, search_transactions: {}, create_draft_entry: {} } as unknown as McpTools;

describe("selectTools", () => {
  it("keeps only the allowlisted tools, so a tool on no list never reaches the agent", () => {
    expect(Object.keys(selectTools(TOOLS, ["list_accounts", "search_transactions", "get_transaction"]))).toEqual([
      "list_accounts",
      "search_transactions",
    ]);
  });
});
