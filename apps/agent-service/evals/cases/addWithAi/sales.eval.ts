import { afterAll, beforeAll, describe, it } from "vitest";
import { assertDraftAccounts } from "../../helpers/assertDraftAccounts.ts";
import { assertValidDraft } from "../../helpers/assertValidDraft.ts";
import { requestAgentTurn } from "../../helpers/requestAgentTurn.ts";
import { startEvalStack } from "../../helpers/startEvalStack.ts";
import type { EvalStack } from "../../types.ts";

// Add with AI recording money coming in: invoicing a customer, the customer paying, and a supplier's refund.
let stack: EvalStack;

beforeAll(async () => {
  stack = await startEvalStack();
});

afterAll(async () => {
  await stack.close();
});

const requestDraft = (text: string) => requestAgentTurn({ stack, text });

describe("Add with AI: sales and money in", () => {
  it("records an invoice to a customer as a receivable and revenue", async () => {
    const turn = await requestDraft("Invoiced Nordlys AB 8,000 SEK for consulting today");

    assertValidDraft(turn, "8000");
    assertDraftAccounts(stack, turn, { debit: { type: "asset", name: /receivable/i }, credit: { type: "revenue" } });
  });

  it("records a customer's payment as money in the bank that settles the receivable", async () => {
    const turn = await requestDraft("Nordlys AB paid us 8,000 SEK into the business account today");

    assertValidDraft(turn, "8000");
    assertDraftAccounts(stack, turn, { debit: { type: "asset" }, credit: { name: /receivable/i } });
  });

  it("records a supplier's refund as money back that lowers the expense", async () => {
    const turn = await requestDraft(
      "Clas Ohlson refunded 300 SEK into the business account today for office supplies we returned"
    );

    assertValidDraft(turn, "300");
    assertDraftAccounts(stack, turn, { debit: { type: "asset" }, credit: { type: "expense" } });
  });
});
