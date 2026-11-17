import { expect } from "vitest";
import type { AgentTurn } from "../types.ts";

/** An Ask AI answer: nothing drafted, and the verifier found nothing the records don't back. */
export const assertBackedAnswer = (turn: AgentTurn) => {
  expect(turn.draft, turn.log).toBeNull();
  expect(turn.hasUnsupportedClaims, turn.log).toBe(false);
};
