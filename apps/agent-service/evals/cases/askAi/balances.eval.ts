import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertBackedAnswer } from "../../helpers/assertBackedAnswer.ts";
import { assertUsedToolMatching } from "../../helpers/assertUsedToolMatching.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import { assertAnswersQuestion } from "../../judge/assertAnswersQuestion.ts";
import type { EvalStack } from "../../types.ts";

// Ask AI on what the business has and owes: balances, the reports themselves, and one account's ledger.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestChatAnswer = (text: string) => requestAgentTurn({ stack, text, conversationType: "chat" });

describe("Ask AI: balances and reports", () => {
  it("says how much is in the bank", async () => {
    const question = "How much money do we have in the business account?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    assertUsedToolMatching(turn, /balance_sheet|trial_balance|account_ledger/);
    await assertAnswersQuestion(question, turn);
  });

  it("says what the business owes", async () => {
    const question = "What do we owe right now?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    assertUsedToolMatching(turn, /balance_sheet|trial_balance/);
    await assertAnswersQuestion(question, turn);
  });

  it("shows the trial balance when asked for it", async () => {
    const turn = await requestChatAnswer("Show me the trial balance");

    assertBackedAnswer(turn);
    expect(turn.resultKinds, turn.log).toContain("trialBalance");
  });

  it("shows the balance sheet when asked for it", async () => {
    const turn = await requestChatAnswer("Show me the balance sheet");

    assertBackedAnswer(turn);
    expect(turn.resultKinds, turn.log).toContain("balanceSheet");
  });

  it("shows one account's transactions from its ledger", async () => {
    const question = "Show the company card's transactions this month";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("get_account_ledger");
    await assertAnswersQuestion(question, turn);
  });
});
