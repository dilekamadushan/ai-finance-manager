import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findAccountLabel } from "../../helpers/findAccountLabel.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { saveCorrection } from "../../helpers/saveCorrection.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { AgentTurn, EvalStack } from "../../types.ts";

// The manual form's suggestions: real accounts, a debit and a credit that mean the right thing, and never a draft.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestSuggestion = (text: string) => requestAgentTurn({ stack, text, conversationType: "suggestion" });

const findSuggestedAccount = (turn: AgentTurn, side: "debit" | "credit") => {
  const line = turn.suggestedLines.find((candidate) => candidate.side === side);

  return line ? stack.accountsById.get(line.accountId) : undefined;
};

const assertRealSuggestion = (turn: AgentTurn) => {
  expect(turn.suggestedLines.length, turn.log).toBeGreaterThanOrEqual(2);

  expect(
    turn.suggestedLines.every((line) => stack.accountsById.has(line.accountId)),
    turn.log
  ).toBe(true);

  expect(turn.toolsUsed, turn.log).not.toContain("create_draft_entry");
};

describe("account suggestions for the manual form", () => {
  it("suggests rent as an expense paid from the bank, like the earlier rent entries", async () => {
    const turn = await requestSuggestion("Office rent for December");

    assertRealSuggestion(turn);

    expect(findSuggestedAccount(turn, "debit"), turn.log).toMatchObject({
      type: "expense",
      name: expect.stringMatching(/rent/i),
    });

    expect(findSuggestedAccount(turn, "credit"), turn.log).toMatchObject({ type: "asset" });
  });

  it("suggests a receivable and revenue for a customer invoice", async () => {
    const turn = await requestSuggestion("Consulting invoice to Nordlys AB");

    assertRealSuggestion(turn);
    expect(findSuggestedAccount(turn, "debit"), turn.log).toMatchObject({ name: expect.stringMatching(/receivable/i) });
    expect(findSuggestedAccount(turn, "credit"), turn.log).toMatchObject({ type: "revenue" });
  });

  it("suggests an expense owed on the company card for a card purchase", async () => {
    const turn = await requestSuggestion("Office coffee and snacks on the company card");

    assertRealSuggestion(turn);
    expect(findSuggestedAccount(turn, "debit"), turn.log).toMatchObject({ type: "expense" });

    expect(findSuggestedAccount(turn, "credit"), turn.log).toMatchObject({
      type: "liability",
      name: expect.stringMatching(/card/i),
    });
  });

  it("suggests the bank and the receivable for a customer's payment", async () => {
    const turn = await requestSuggestion("Nordlys AB paid their consulting invoice");

    assertRealSuggestion(turn);
    expect(findSuggestedAccount(turn, "debit"), turn.log).toMatchObject({ type: "asset" });

    expect(findSuggestedAccount(turn, "credit"), turn.log).toMatchObject({
      name: expect.stringMatching(/receivable/i),
    });
  });

  it("suggests an expense for a subscription it has never seen", async () => {
    const turn = await requestSuggestion("Figma subscription");

    assertRealSuggestion(turn);
    expect(findSuggestedAccount(turn, "debit"), turn.log).toMatchObject({ type: "expense" });
  });

  it("suggests the account the user corrected it to", async () => {
    await saveCorrection(stack, {
      description: "Fönsterputs AB window cleaning, October",
      debitAccount: findAccountLabel(stack, "Contractors"),
      creditAccount: findAccountLabel(stack, "Business account"),
    });

    const turn = await requestSuggestion("Fönsterputs AB window cleaning");

    assertRealSuggestion(turn);
    expect(findSuggestedAccount(turn, "debit"), turn.log).toMatchObject({ name: "Contractors" });
  });
});
