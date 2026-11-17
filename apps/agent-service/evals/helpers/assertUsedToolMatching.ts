import { expect } from "vitest";
import type { AgentTurn } from "../types.ts";

/** One of a family of tools was used, e.g. /balance_sheet|trial_balance/: either answers the question. */
export const assertUsedToolMatching = (turn: AgentTurn, pattern: RegExp) => {
  expect(
    turn.toolsUsed.some((tool) => pattern.test(tool)),
    turn.log
  ).toBe(true);
};
