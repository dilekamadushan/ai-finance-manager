import { describe, expect, it } from "vitest";
import { buildChatInstructions } from "../../../../src/agents/accounting/prompts/buildChatInstructions.ts";

const INSTRUCTIONS = buildChatInstructions("2026-11-13");

describe("buildChatInstructions", () => {
  it("answers from the records and never writes", () => {
    expect(INSTRUCTIONS).toContain("Today is 2026-11-13.");
    expect(INSTRUCTIONS).toMatch(/cannot create, post or change entries/);
    expect(INSTRUCTIONS).toMatch(/point them to New entry, where Add with AI drafts it/);
    expect(INSTRUCTIONS).not.toMatch(/create_draft_entry/);
  });

  it("says which tool to use when, with totals from the reports and any other arithmetic from calculate", () => {
    expect(INSTRUCTIONS).toMatch(/"how much did we pay…".*→ search_transactions/);
    expect(INSTRUCTIONS).toMatch(/Account names, codes or types → list_accounts/);
    expect(INSTRUCTIONS).toMatch(/A total for a period.*→ get_income_statement/);
    expect(INSTRUCTIONS).toMatch(/owns or owes.*→ get_balance_sheet/);
    expect(INSTRUCTIONS).toMatch(/history or its balance on a date → get_account_ledger/);
    expect(INSTRUCTIONS).toMatch(/A total a report already gives .* comes from the report/);
    expect(INSTRUCTIONS).toMatch(/Two periods or dates compared .* then calculate/);
  });
});
