import type { AccountSuggestion } from "@spiich/shared";
import { createEmptyLine } from "./createEmptyLine.ts";
import type { EntryLineValues } from "../types.ts";

const countSide = (suggestedLines: AccountSuggestion[], side: AccountSuggestion["side"]) =>
  suggestedLines.filter((line) => line.side === side).length;

/** The suggested accounts as form lines; with one debit and one credit, an amount already typed goes on both. */
export const buildSuggestedLines = (
  suggestedLines: AccountSuggestion[],
  currentLines: EntryLineValues[]
): EntryLineValues[] => {
  const typedAmount = currentLines.map((line) => line.debit || line.credit).find(Boolean) ?? "";
  const isOneOnEachSide = countSide(suggestedLines, "debit") === 1 && countSide(suggestedLines, "credit") === 1;
  const amount = isOneOnEachSide ? typedAmount : "";

  return suggestedLines.map((line) => ({
    ...createEmptyLine(),
    accountId: line.accountId,
    debit: line.side === "debit" ? amount : "",
    credit: line.side === "credit" ? amount : "",
  }));
};
