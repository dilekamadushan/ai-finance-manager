import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

// A EUR account next to a SEK bank: 1,000 EUR moved in, then 200 EUR moved back, both at the seeded 11.50.
// In SEK it holds 11,500 − 2,300 = 9,200; in its own currency 1,000 − 200 = 800 EUR.
let context: TestContext;
const accounts: Record<string, string> = {};

const createAccount = async (body: object) => (await context.api.post("/api/accounts").send(body).expect(201)).body.id;

const postEurTransfer = (body: { date: string; amount: string; intoEur: boolean }) =>
  context.api
    .post("/api/entries")
    .set("idempotency-key", randomUUID())
    .send({
      date: body.date,
      description: body.intoEur ? "Moved to the EUR account" : "Moved back to the bank",
      currency: "EUR",
      lines: [
        { accountId: body.intoEur ? accounts.eur : accounts.bank, side: "debit", amount: body.amount },
        { accountId: body.intoEur ? accounts.bank : accounts.eur, side: "credit", amount: body.amount },
      ],
    })
    .expect(201);

beforeAll(async () => {
  context = await createTestContext();
  accounts.bank = await createAccount({ code: "1930", name: "Bank", type: "asset" });
  accounts.eur = await createAccount({ code: "1940", name: "EUR account", type: "asset", currency: "EUR" });

  await postEurTransfer({ date: "2026-02-01", amount: "1000", intoEur: true });
  await postEurTransfer({ date: "2026-02-15", amount: "200", intoEur: false });
});

afterAll(async () => {
  await context.close();
});

describe("an account in its own currency", () => {
  it("shows its balance in EUR next to SEK in the trial balance, which still balances in SEK", async () => {
    const { body } = await context.api.get("/api/reports/trial-balance?asOf=2026-12-31").expect(200);

    expect(body.rows).toEqual([
      expect.objectContaining({ code: "1930", currency: "SEK", credit: "9200.0000", ownBalance: null }),
      expect.objectContaining({ code: "1940", currency: "EUR", debit: "9200.0000", ownBalance: "800.0000" }),
    ]);

    expect(body.difference).toBe("0.0000");
  });

  it("shows it in the balance sheet, which still balances in SEK", async () => {
    const { body } = await context.api.get("/api/reports/balance-sheet?asOf=2026-12-31").expect(200);

    expect(body.assets.lines).toContainEqual(
      expect.objectContaining({ code: "1940", amount: "9200.0000", ownBalance: "800.0000" })
    );

    expect(body.difference).toBe("0.0000");
  });

  it("gives its ledger each line and the running balance in EUR, and the balance on the date asked for", async () => {
    const { body } = await context.api.get(`/api/accounts/${accounts.eur}/ledger?from=2026-02-15&to=2026-12-31`);

    expect(body).toMatchObject({ ownOpeningBalance: "1000.0000", ownClosingBalance: "800.0000" });

    expect(body.lines).toEqual([
      expect.objectContaining({ side: "credit", amount: "2300.0000", ownAmount: "200.0000", ownBalance: "800.0000" }),
    ]);
  });
});
