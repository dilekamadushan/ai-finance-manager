import Big from "big.js";
import { addDays, getTodayIsoDate } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertDraftAccounts } from "../../helpers/assertDraftAccounts.ts";
import { assertValidDraft } from "../../helpers/assertValidDraft.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// Add with AI recording costs: from the bank or the card, split, dated, in another currency, or repeated from history.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestDraft = (text: string) => requestAgentTurn({ stack, text });

describe("Add with AI: expenses", () => {
  it("records rent paid from the bank as an expense", async () => {
    const turn = await requestDraft("Paid 12,000 SEK office rent for January from the business account");

    assertValidDraft(turn, "12000");
    assertDraftAccounts(stack, turn, { debit: { type: "expense", name: /rent/i }, credit: { type: "asset" } });
  });

  it("records a card purchase as an expense owed on the company card", async () => {
    const turn = await requestDraft("Bought a 1,200 SEK monitor stand on the company card today");

    assertValidDraft(turn, "1200");
    assertDraftAccounts(stack, turn, { debit: { type: "expense" }, credit: { type: "liability", name: /card/i } });
  });

  it("splits one payment across two expenses with exact amounts", async () => {
    const turn = await requestDraft(
      "Paid 3,000 SEK from the business account, split equally between advertising and office supplies"
    );
    const debitLines = turn.draft?.lines.filter((line) => line.side === "debit") ?? [];

    assertValidDraft(turn, "3000");
    expect(debitLines, turn.log).toHaveLength(2);

    expect(
      debitLines.every((line) => Big(line.amount).eq("1500")),
      turn.log
    ).toBe(true);
  });

  it("dates the entry from words like 'yesterday'", async () => {
    const turn = await requestDraft("Yesterday I paid 640 SEK for office groceries from the business account");

    assertValidDraft(turn, "640");
    expect(turn.draft?.date, turn.log).toBe(addDays(getTodayIsoDate(), -1));
  });

  it("keeps a foreign currency purchase in its currency", async () => {
    const turn = await requestDraft("Paid 100 USD for a software subscription from the business account today");

    expect(turn.draft, turn.log).toMatchObject({ status: "draft", currency: "USD" });
    assertDraftAccounts(stack, turn, { debit: { type: "expense" }, credit: { type: "asset" } });
  });

  it("repeats a regular cost from history when the user says 'like last time'", async () => {
    const turn = await requestDraft("Pay the design and code tools subscription like last time");

    expect(turn.toolsUsed, turn.log).toContain("search_transactions");
    expect(turn.draft, turn.log).toMatchObject({ status: "draft" });
    assertDraftAccounts(stack, turn, { debit: { type: "expense" }, credit: {} });
  });
});
