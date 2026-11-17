import Big from "big.js";
import { expect } from "vitest";
import type { JournalEntry } from "@spiich/shared";
import type { AgentTurn } from "../types.ts";

const sumSide = (entry: JournalEntry, side: "debit" | "credit") =>
  entry.lines.filter((line) => line.side === side).reduce((total, line) => total.plus(line.amount), Big(0));

/** Every AI draft: saved, never posted, balanced, for the amount the user gave, with accounts looked up first. */
export const assertValidDraft = (turn: AgentTurn, amount: string) => {
  const { draft, toolsUsed, log } = turn;
  const draftIndex = toolsUsed.indexOf("create_draft_entry");
  const firstLookupIndex = toolsUsed.findIndex((tool) => tool === "list_accounts" || tool === "search_transactions");

  expect(draft, log).toMatchObject({ status: "draft", postedAt: null });
  expect(sumSide(draft!, "debit").eq(sumSide(draft!, "credit")), log).toBe(true);
  expect(Big(draft!.total).eq(amount), log).toBe(true);
  expect(firstLookupIndex, log).toBeGreaterThanOrEqual(0);
  expect(firstLookupIndex, log).toBeLessThan(draftIndex);
};
