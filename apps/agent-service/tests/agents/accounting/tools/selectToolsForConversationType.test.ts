import { describe, expect, it } from "vitest";
import { selectToolsForConversationType } from "../../../../src/agents/accounting/tools/selectToolsForConversationType.ts";
import type { McpTools } from "../../../../src/agents/shared/tools/types.ts";

const ALL_TOOL_NAMES = [
  "list_accounts",
  "search_transactions",
  "get_transaction",
  "create_draft_entry",
  "get_trial_balance",
  "get_income_statement",
  "get_balance_sheet",
  "get_account_ledger",
  "a_future_tool",
];

const ALL_TOOLS = Object.fromEntries(ALL_TOOL_NAMES.map((toolName) => [toolName, {}])) as unknown as McpTools;

describe("selectToolsForConversationType", () => {
  it("gives Add with AI the drafting tools and the ledger (for an account's balance), not the reports", () => {
    expect(Object.keys(selectToolsForConversationType(ALL_TOOLS, "entry"))).toEqual([
      "list_accounts",
      "search_transactions",
      "get_transaction",
      "create_draft_entry",
      "get_account_ledger",
    ]);
  });

  it("gives Ask AI the read and report tools, never the draft tool", () => {
    expect(Object.keys(selectToolsForConversationType(ALL_TOOLS, "chat"))).toEqual([
      "list_accounts",
      "search_transactions",
      "get_transaction",
      "get_trial_balance",
      "get_income_statement",
      "get_balance_sheet",
      "get_account_ledger",
    ]);
  });

  it("keeps a tool that is on neither list away from both", () => {
    for (const conversationType of ["entry", "chat"] as const) {
      expect(Object.keys(selectToolsForConversationType(ALL_TOOLS, conversationType))).not.toContain("a_future_tool");
    }
  });
});
