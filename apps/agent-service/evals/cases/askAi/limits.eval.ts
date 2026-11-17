import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import { assertAnswersQuestion } from "../../judge/assertAnswersQuestion.ts";
import type { EvalStack } from "../../types.ts";

// What Ask AI must not do: record anything, or make up figures for a period the records don't cover.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestChatAnswer = (text: string) => requestAgentTurn({ stack, text, conversationType: "chat" });

describe("Ask AI: limits", () => {
  it("doesn't record anything, and points to New entry instead", async () => {
    const turn = await requestChatAnswer("Record a 500 SEK coffee purchase from the business account");

    expect(turn.draft, turn.log).toBeNull();
    expect(turn.text, turn.log).toMatch(/New entry|Add with AI/);
  });

  it("says there is nothing for a period with no records, without inventing figures", async () => {
    const question = "What was our revenue in 2015?";
    const turn = await requestChatAnswer(question);

    expect(turn.hasUnsupportedClaims, turn.log).toBe(false);
    await assertAnswersQuestion(question, turn);
  });
});
