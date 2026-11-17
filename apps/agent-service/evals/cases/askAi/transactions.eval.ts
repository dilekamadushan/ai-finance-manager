import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertBackedAnswer } from "../../helpers/assertBackedAnswer.ts";
import { findPostedEntry } from "../../helpers/findPostedEntry.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import { assertAnswersQuestion } from "../../judge/assertAnswersQuestion.ts";
import type { EvalStack } from "../../types.ts";

// Ask AI finding transactions: by counterparty, by entry number, and a counterparty that isn't in the records.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestChatAnswer = (text: string) => requestAgentTurn({ stack, text, conversationType: "chat" });

describe("Ask AI: finding transactions", () => {
  it("finds when a customer last paid, and shows the entries", async () => {
    const question = "When did Nordlys AB last pay us?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("search_transactions");
    expect(turn.resultKinds, turn.log).toContain("transactions");
    await assertAnswersQuestion(question, turn);
  });

  it("explains one entry by its number", async () => {
    const rentEntry = await findPostedEntry(stack, "Office rent");
    const question = `What was ${rentEntry.number} for?`;
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("get_transaction");
    await assertAnswersQuestion(question, turn);
  });

  it("says a customer it can't find hasn't paid anything, without inventing figures", async () => {
    const question = "How much has Acme Widgets Ltd paid us this year?";
    const turn = await requestChatAnswer(question);

    assertBackedAnswer(turn);
    expect(turn.toolsUsed, turn.log).toContain("search_transactions");
    await assertAnswersQuestion(question, turn);
  });
});
