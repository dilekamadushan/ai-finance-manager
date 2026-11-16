import { describe, expect, it } from "vitest";
import { buildEntryInstructions } from "../../../../src/agents/accounting/prompts/buildEntryInstructions.ts";

const INSTRUCTIONS = buildEntryInstructions("2026-11-13");

describe("buildEntryInstructions", () => {
  it("gives the agent today's date and the base currency", () => {
    expect(INSTRUCTIONS).toContain("Today is 2026-11-13.");
    expect(INSTRUCTIONS).toContain("SEK");
  });

  it("keeps the entry rules: drafts only, no invented accounts", () => {
    expect(INSTRUCTIONS).toMatch(/only create drafts/);
    expect(INSTRUCTIONS).toMatch(/never invent accounts/);
  });

  it("says which tool to use when", () => {
    expect(INSTRUCTIONS).toMatch(/"like last time".*→ search_transactions/);
    expect(INSTRUCTIONS).toMatch(/An entry number .*→ get_transaction/);
    expect(INSTRUCTIONS).toMatch(/Only when all of that is known → create_draft_entry/);
  });

  it("looks up an account's balance for a pay-off, and sends finance questions to Ask AI", () => {
    expect(INSTRUCTIONS).toMatch(/"pay off the card".*→ get_account_ledger/);
    expect(INSTRUCTIONS).toMatch(/Questions about the user's finances .* are answered in Ask AI/);
  });
});
