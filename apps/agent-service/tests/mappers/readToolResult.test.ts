import { describe, expect, it } from "vitest";
import { readToolResult } from "../../src/mappers/readToolResult.ts";
import { buildEntry } from "../helpers/buildEntry.ts";

const INCOME_STATEMENT = {
  from: "2026-01-01",
  to: "2026-11-15",
  currency: "SEK",
  revenue: { lines: [], total: "0.0000" },
  expenses: { lines: [], total: "12000.0000" },
  netIncome: "-12000.0000",
};

describe("readToolResult", () => {
  it("shows the entries a search found", () => {
    const entry = buildEntry();

    expect(readToolResult("search_transactions", { structuredContent: { items: [entry], total: 1 } })).toEqual({
      kind: "transactions",
      entries: [entry],
      total: 1,
    });
  });

  it("shows each report tool's report as its own kind", () => {
    expect(readToolResult("get_income_statement", { structuredContent: INCOME_STATEMENT })).toEqual({
      kind: "incomeStatement",
      report: INCOME_STATEMENT,
    });

    expect(readToolResult("get_balance_sheet", { structuredContent: { currency: "SEK" } })?.kind).toBe("balanceSheet");
    expect(readToolResult("get_trial_balance", { structuredContent: { currency: "SEK" } })?.kind).toBe("trialBalance");

    expect(readToolResult("get_account_ledger", { structuredContent: { currency: "SEK" } })?.kind).toBe(
      "accountLedger"
    );
  });

  it("shows nothing for other tools or a result that isn't a report", () => {
    expect(readToolResult("list_accounts", { structuredContent: { accounts: [] } })).toBeNull();
    expect(readToolResult("get_income_statement", { content: [{ type: "text", text: "failed" }] })).toBeNull();
  });
});
