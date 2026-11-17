import { expect } from "vitest";
import type { AgentTurn } from "../types.ts";

/** An Ask AI answer: nothing drafted, and every figure in it found in what the tools returned. */
export const assertBackedAnswer = (turn: AgentTurn) => {
  expect(turn.draft, turn.log).toBeNull();
  expect(turn.hasFiguresWarning, turn.log).toBe(false);
};
