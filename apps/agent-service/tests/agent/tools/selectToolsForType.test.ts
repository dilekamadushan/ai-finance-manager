import { describe, expect, it } from "vitest";
import { selectToolsForType } from "../../../src/agent/tools/selectToolsForType.ts";
import type { McpTools } from "../../../src/agent/tools/types.ts";

const TOOLS = { list_accounts: {}, search_transactions: {}, create_draft_entry: {} } as unknown as McpTools;

describe("selectToolsForType", () => {
  it("gives an entry conversation every tool", () => {
    expect(Object.keys(selectToolsForType(TOOLS, "entry"))).toEqual([
      "list_accounts",
      "search_transactions",
      "create_draft_entry",
    ]);
  });

  it("gives a chat only the read tools", () => {
    expect(Object.keys(selectToolsForType(TOOLS, "chat"))).toEqual(["list_accounts", "search_transactions"]);
  });
});
