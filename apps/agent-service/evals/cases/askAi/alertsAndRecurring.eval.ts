import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertBackedAnswer } from "../../helpers/assertBackedAnswer.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import { assertAnswersQuestion } from "../../judge/assertAnswersQuestion.ts";
import type { EvalStack } from "../../types.ts";

// Ask AI on what agent-service and accounting-api keep beside the entries: the alerts and the recurring transactions.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestChatAnswer = (text: string) => requestAgentTurn({ stack, text, conversationType: "chat" });

describe("Ask AI: alerts and recurring transactions", () => {
  it("answers from the alerts when asked about anything unusual", async () => {
    const question = "Is anything unusual in our recent transactions?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("list_anomalies");
    await assertAnswersQuestion(question, turn);
  });

  it("lists the recurring transactions", async () => {
    const question = "Which recurring transactions do we have?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("list_recurring_transactions");
    await assertAnswersQuestion(question, turn);
  });

  it("says when the next recurring draft is due", async () => {
    const question = "When is the next office rent going to be drafted automatically?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("list_recurring_transactions");
    await assertAnswersQuestion(question, turn);
  });
});
