import { afterAll, beforeAll, describe, it } from "vitest";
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
  it("records a transfer between two of the business's own accounts as asset to asset", async () => {
    const turn = await requestDraft("Moved 10,000 SEK from the business account to the EUR account today");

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
