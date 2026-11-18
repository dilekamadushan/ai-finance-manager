import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { assertDraftAccounts } from "../../helpers/assertDraftAccounts.ts";
import { assertValidDraft } from "../../helpers/assertValidDraft.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// Add with AI recording money moving between the business's own accounts, the owner's money, and salaries.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestDraft = (text: string) => requestAgentTurn({ stack, text });

describe("Add with AI: transfers, equity and salaries", () => {
  it("records money moved into the EUR account in EUR, at the rate given, as asset to asset", async () => {
    const turn = await requestDraft(
      "Moved 1,000 EUR from the business account to the EUR account today, at 11.50 SEK per euro"
    );

    // An entry can use accounts in its own currency or the base one, so a transfer into the EUR account is in EUR.
    expect(turn.draft, turn.log).toMatchObject({ status: "draft", currency: "EUR" });

    assertDraftAccounts(stack, turn, {
      debit: { type: "asset", name: /EUR/ },
      credit: { type: "asset", name: /business account/i },
    });
  });

  it("records the owner paying in share capital as equity", async () => {
    const turn = await requestDraft("The owner paid in 50,000 SEK share capital to the business account today");

    assertValidDraft(turn, "50000");
    assertDraftAccounts(stack, turn, { debit: { type: "asset" }, credit: { type: "equity" } });
  });

  it("records salaries paid from the bank as an expense", async () => {
    const turn = await requestDraft("Paid 35,000 SEK in salaries from the business account today");

    assertValidDraft(turn, "35000");
    assertDraftAccounts(stack, turn, { debit: { type: "expense", name: /salar/i }, credit: { type: "asset" } });
  });
});
