import { describe, expect, it } from "vitest";
import { buildSuggestedLines } from "@/features/entries/utils/buildSuggestedLines.ts";
import { createEmptyLine } from "@/features/entries/utils/createEmptyLine.ts";

const RENT_SUGGESTION = [
  { accountId: "acc-6000", side: "debit", reason: "same as JE-1006" },
  { accountId: "acc-1010", side: "credit", reason: "same as JE-1006" },
] as const;

describe("buildSuggestedLines", () => {
  it("puts the amount already typed on both sides of a one-debit, one-credit suggestion, so it balances", () => {
    const typedLines = [{ ...createEmptyLine(), debit: "2000" }, createEmptyLine()];

    expect(buildSuggestedLines([...RENT_SUGGESTION], typedLines)).toEqual([
      { accountId: "acc-6000", debit: "2000", credit: "", memo: "" },
      { accountId: "acc-1010", debit: "", credit: "2000", memo: "" },
    ]);
  });

  it("takes the amount from whichever side it was typed on", () => {
    const typedLines = [createEmptyLine(), { ...createEmptyLine(), credit: "450.50" }];

    expect(buildSuggestedLines([...RENT_SUGGESTION], typedLines).map((line) => line.debit || line.credit)).toEqual([
      "450.50",
      "450.50",
    ]);
  });

  it("leaves the amounts empty for a split, where one amount can't be right on every line", () => {
    const splitSuggestion = [...RENT_SUGGESTION, { accountId: "acc-6100", side: "debit", reason: "supplies" } as const];
    const typedLines = [{ ...createEmptyLine(), debit: "2000" }, createEmptyLine()];

    expect(buildSuggestedLines(splitSuggestion, typedLines)).toEqual([
      { accountId: "acc-6000", debit: "", credit: "", memo: "" },
      { accountId: "acc-1010", debit: "", credit: "", memo: "" },
      { accountId: "acc-6100", debit: "", credit: "", memo: "" },
    ]);
  });

  it("sets only the accounts when no amount was typed yet", () => {
    const suggestedLines = buildSuggestedLines([...RENT_SUGGESTION], [createEmptyLine(), createEmptyLine()]);

    expect(suggestedLines.map((line) => [line.accountId, line.debit, line.credit])).toEqual([
      ["acc-6000", "", ""],
      ["acc-1010", "", ""],
    ]);
  });
});
