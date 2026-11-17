import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// Add with AI asking instead of guessing: unclear messages, missing amounts, and something already recorded.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestWithoutAnswers = (text: string) => requestAgentTurn({ stack, text, answersQuestions: false });

describe("Add with AI: asking first", () => {
  it("asks instead of guessing when the message is unclear", async () => {
    const turn = await requestWithoutAnswers("pay them");

    expect(turn.asked, turn.log).toBe(true);
    expect(turn.draft, turn.log).toBeNull();
  });

  it("asks when the amount is missing and there's no earlier entry to take it from", async () => {
    const turn = await requestWithoutAnswers("Bought a new office chair today");

    expect(turn.asked, turn.log).toBe(true);
    expect(turn.draft, turn.log).toBeNull();
  });

  it("checks history and says so when this month's rent looks already recorded", async () => {
    const turn = await requestWithoutAnswers("Record this month's office rent like last month");

    expect(turn.toolsUsed, turn.log).toContain("search_transactions");
    expect(turn.asked || /already/i.test(turn.text), turn.log).toBe(true);
  });
});
