import { describe, expect, it } from "vitest";
import { buildAccountCorrection } from "@/features/entries/utils/buildAccountCorrection.ts";
import { createEmptyEntryValues } from "@/features/entries/utils/createEmptyEntryValues.ts";
import type { EntryFormValues } from "@/features/entries/types.ts";
import { buildEntry } from "../../../helpers/buildEntry.ts";
import { testAccounts } from "../../../fixtures.ts";

// The AI drafted Dr 6000 Rent / Cr 1010 Checking.
const aiDraftEntry = buildEntry({ status: "draft", description: "Office supplies from Clas Ohlson" });

const buildPostedValues = (debitAccountId: string, amount = "12000"): EntryFormValues => ({
  ...createEmptyEntryValues(),
  description: "  Office supplies from Clas Ohlson ",
  lines: [
    { accountId: debitAccountId, debit: amount, credit: "", memo: "" },
    { accountId: "acc-1010", debit: "", credit: amount, memo: "" },
  ],
});

describe("buildAccountCorrection", () => {
  it("returns the accounts as posted, by name, when the user changed one of the AI's accounts", () => {
    const values = buildPostedValues("acc-6100");

    expect(buildAccountCorrection({ aiDraftEntry, values, accounts: testAccounts })).toEqual({
      description: "Office supplies from Clas Ohlson",
      accounts: [
        { side: "debit", account: "6100 Office supplies" },
        { side: "credit", account: "1010 Checking" },
      ],
    });
  });

  it("is not a correction when only the amount or the text changed", () => {
    const values = buildPostedValues("acc-6000", "450");

    expect(buildAccountCorrection({ aiDraftEntry, values, accounts: testAccounts })).toBeNull();
  });

  it("is not a correction when the same lines were only put in another order", () => {
    const values = buildPostedValues("acc-6000");

    values.lines.reverse();

    expect(buildAccountCorrection({ aiDraftEntry, values, accounts: testAccounts })).toBeNull();
  });

  it("is a correction when an account moved to the other side", () => {
    const values = buildPostedValues("acc-6000");
    const [debitLine, creditLine] = values.lines;

    values.lines = [
      { ...debitLine!, debit: "", credit: "12000" },
      { ...creditLine!, debit: "12000", credit: "" },
    ];

    expect(buildAccountCorrection({ aiDraftEntry, values, accounts: testAccounts })?.accounts).toEqual([
      { side: "credit", account: "6000 Rent" },
      { side: "debit", account: "1010 Checking" },
    ]);
  });
});
