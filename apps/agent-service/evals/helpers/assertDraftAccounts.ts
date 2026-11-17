import { expect } from "vitest";
import { findDraftAccount } from "./findDraftAccount.ts";
import type { AgentTurn, EvalStack, ExpectedAccount, ExpectedDraftAccounts } from "../types.ts";

const buildAccountMatcher = ({ type, name }: ExpectedAccount) => ({
  ...(type ? { type } : {}),
  ...(name ? { name: expect.stringMatching(name) } : {}),
});

/** The draft's accounts mean the right thing, e.g. debit an expense, credit the bank; never exact codes. */
export const assertDraftAccounts = (stack: EvalStack, turn: AgentTurn, expected: ExpectedDraftAccounts) => {
  expect(findDraftAccount(stack, turn.draft, "debit"), turn.log).toMatchObject(buildAccountMatcher(expected.debit));
  expect(findDraftAccount(stack, turn.draft, "credit"), turn.log).toMatchObject(buildAccountMatcher(expected.credit));
};
