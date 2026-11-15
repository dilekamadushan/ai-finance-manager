import type { JournalLine } from "@spiich/shared";
import { describe, expect, it } from "vitest";
import { summarizeLines } from "@/features/transactions/utils/summarizeLines.ts";
import { testAccounts } from "../../../fixtures.ts";

const accountsById = new Map(testAccounts.map((account) => [account.id, account]));

describe("summarizeLines", () => {
  it("shows the debit and credit accounts of a two-line entry", () => {
    const lines: JournalLine[] = [
      { accountId: "acc-6000", side: "debit", amount: "2000.00", memo: null },
      { accountId: "acc-1010", side: "credit", amount: "2000.00", memo: null },
    ];

    expect(summarizeLines(lines, accountsById)).toBe("Dr 6000 Rent · Cr 1010 Checking");
  });

  it("collapses entries with more than two lines", () => {
    const lines: JournalLine[] = [
      { accountId: "acc-6000", side: "debit", amount: "2000.00", memo: null },
      { accountId: "acc-6100", side: "debit", amount: "300.00", memo: null },
      { accountId: "acc-1010", side: "credit", amount: "2300.00", memo: null },
    ];

    expect(summarizeLines(lines, accountsById)).toBe("Split · 3 accounts");
  });
});
