import { afterAll, beforeAll, describe, it } from "vitest";
import { assertDraftAccounts } from "../../helpers/assertDraftAccounts.ts";
import { findAccountLabel } from "../../helpers/findAccountLabel.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { saveCorrection } from "../../helpers/saveCorrection.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// Add with AI learning the user's way of recording: a correction from an earlier post, a nickname, a fix in chat.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

describe("Add with AI: learning the user's way of recording", () => {
  it("drafts to the account the user corrected it to last time", async () => {
    await saveCorrection(stack, {
      description: "Paid 450 SEK to Städbolaget AB for office cleaning",
      debitAccount: findAccountLabel(stack, "Contractors"),
      creditAccount: findAccountLabel(stack, "Business account"),
    });

    const turn = await requestAgentTurn({
      stack,
      text: "Paid 520 SEK to Städbolaget AB for office cleaning today from the business account",
    });

    assertDraftAccounts(stack, turn, { debit: { name: /^Contractors$/ }, credit: { type: "asset" } });
  });

  it("uses a name the user gave an account earlier in the conversation", async () => {
    const turn = await requestAgentTurn({
      stack,
      text: "When I say 'the plastic' I mean the company card.",
      followUps: ["Bought printer ink for 300 SEK on the plastic today"],
    });

    assertDraftAccounts(stack, turn, { debit: { type: "expense" }, credit: { type: "liability", name: /card/i } });
  });

  it("redrafts when the user corrects the draft in the chat", async () => {
    const turn = await requestAgentTurn({
      stack,
      text: "Bought printer paper for 450 SEK today from the business account",
      followUps: ["No, it was paid with the company card"],
    });

    assertDraftAccounts(stack, turn, { debit: { type: "expense" }, credit: { type: "liability", name: /card/i } });
  });
});
