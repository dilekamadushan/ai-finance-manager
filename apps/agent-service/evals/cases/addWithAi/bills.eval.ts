import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertDraftAccounts } from "../../helpers/assertDraftAccounts.ts";
import { assertValidDraft } from "../../helpers/assertValidDraft.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// Add with AI recording what the business owes: a bill to pay later, paying it, and paying off the company card.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestDraft = (text: string) => requestAgentTurn({ stack, text });

describe("Add with AI: bills and what we owe", () => {
  it("records a supplier's bill to pay later as an expense and a payable", async () => {
    const turn = await requestDraft(
      "Got a 6,000 SEK invoice from our freelance developer today, we'll pay it next month"
    );

    assertValidDraft(turn, "6000");
    assertDraftAccounts(stack, turn, { debit: { type: "expense" }, credit: { type: "liability", name: /payable/i } });
  });

  it("records paying a bill already recorded as settling the payable, not a second expense", async () => {
    const turn = await requestDraft("Paid the freelance developer's 6,000 SEK invoice from the business account today");

    assertValidDraft(turn, "6000");
    assertDraftAccounts(stack, turn, { debit: { type: "liability", name: /payable/i }, credit: { type: "asset" } });
  });

  it("pays off the card for its balance, read from the card's ledger", async () => {
    const turn = await requestDraft("Pay off the company card from the business account");

    expect(turn.toolsUsed, turn.log).toContain("get_account_ledger");
    expect(turn.draft, turn.log).toMatchObject({ status: "draft" });
    assertDraftAccounts(stack, turn, { debit: { type: "liability", name: /card/i }, credit: { type: "asset" } });
  });
});
