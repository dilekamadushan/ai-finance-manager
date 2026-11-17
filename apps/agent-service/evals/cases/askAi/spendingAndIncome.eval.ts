import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertBackedAnswer } from "../../helpers/assertBackedAnswer.ts";
import { assertUsedToolMatching } from "../../helpers/assertUsedToolMatching.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import { assertAnswersQuestion } from "../../judge/assertAnswersQuestion.ts";
import type { EvalStack } from "../../types.ts";

// Ask AI on money spent and earned: totals from the reports, comparisons through calculate, and follow-ups.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestChatAnswer = (text: string, followUps: string[] = []) =>
  requestAgentTurn({ stack, text, followUps, conversationType: "chat" });

describe("Ask AI: spending and income", () => {
  it("gives this year's spending on rent", async () => {
    const question = "How much have we spent on office rent this year?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    assertUsedToolMatching(turn, /income_statement|account_ledger/);
    await assertAnswersQuestion(question, turn);
  });

  it("names last month's biggest expenses", async () => {
    const question = "What were our three biggest expenses last month?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    assertUsedToolMatching(turn, /income_statement/);
    await assertAnswersQuestion(question, turn);
  });

  it("gives this month's profit", async () => {
    const question = "What is our profit so far this month?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    assertUsedToolMatching(turn, /income_statement/);
    await assertAnswersQuestion(question, turn);
  });

  it("compares two quarters with calculate, so the change is backed by a tool", async () => {
    const question = "How does this quarter's revenue compare to last quarter, as an amount and a percentage?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("calculate");
    await assertAnswersQuestion(question, turn);
  });

  it("answers a follow-up about another period in the same conversation", async () => {
    const turn = await requestChatAnswer("What did we spend on software this month?", ["And the month before?"]);

    assertBackedAnswer(turn);
    await assertAnswersQuestion("What did we spend on software this month, and the month before?", turn);
  });
});
