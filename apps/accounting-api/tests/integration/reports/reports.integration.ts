import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

// One user's small set of books, with every case the reports must handle: a draft, a reversal, a foreign-currency
// purchase and last year's sale. The expected figures are worked out by hand in the comments.
let context: TestContext;
let otherUser: TestContext;
const accounts: Record<string, string> = {};
/** Later than any day these tests run, so a period starting then and ending today runs backwards. */
const FUTURE_DATE = "2099-01-01";

const createAccount = async (body: object) => (await context.api.post("/api/accounts").send(body).expect(201)).body.id;

const sendEntry = async (path: string, body: object) =>
  (await context.api.post(path).set("idempotency-key", randomUUID()).send(body).expect(201)).body;

const buildLines = (debitAccount: string, creditAccount: string, amount: string) => [
  { accountId: accounts[debitAccount], side: "debit", amount },
  { accountId: accounts[creditAccount], side: "credit", amount },
];

beforeAll(async () => {
  context = await createTestContext();
  otherUser = await createTestContext();

  accounts.bank = await createAccount({ code: "1930", name: "Bank", type: "asset" });
  accounts.card = await createAccount({ code: "2890", name: "Company card", type: "liability" });
  accounts.capital = await createAccount({ code: "2081", name: "Share capital", type: "equity" });
  accounts.sales = await createAccount({ code: "3001", name: "Sales", type: "revenue" });
  accounts.rent = await createAccount({ code: "5010", name: "Rent", type: "expense" });
  accounts.software = await createAccount({ code: "5420", name: "Software", type: "expense" });

  await sendEntry("/api/entries", {
    date: "2025-12-20",
    description: "Last year's sale",
    lines: buildLines("bank", "sales", "1000"),
  });

  await sendEntry("/api/entries", {
    date: "2026-01-02",
    description: "Owner investment",
    lines: buildLines("bank", "capital", "50000"),
  });

  await sendEntry("/api/entries", {
    date: "2026-02-01",
    description: "Rent February",
    lines: buildLines("rent", "bank", "12000"),
  });

  await sendEntry("/api/entries", {
    date: "2026-02-10",
    description: "Sales February",
    lines: buildLines("bank", "sales", "20000"),
  });

  // 100 USD at 10.5 = 1,050 SEK
  await sendEntry("/api/entries", {
    date: "2026-03-05",
    description: "Design tool, USD",
    currency: "USD",
    exchangeRate: "10.5",
    lines: buildLines("software", "card", "100"),
  });

  await sendEntry("/api/entries/drafts", {
    date: "2026-03-10",
    description: "Draft, not posted",
    lines: buildLines("rent", "bank", "9999"),
  });

  const mistake = await sendEntry("/api/entries", {
    date: "2026-03-15",
    description: "Sale booked by mistake",
    lines: buildLines("bank", "sales", "3000"),
  });

  await context.api
    .post(`/api/entries/${mistake.id}/reverse`)
    .set("idempotency-key", randomUUID())
    .send({ date: "2026-03-16" })
    .expect(201);
});

afterAll(async () => {
  await context.close();
  await otherUser.close();
});

describe("trial balance", () => {
  it("balances, converts foreign currency, leaves out drafts, and nets a reversal to zero", async () => {
    const { body } = await context.api.get("/api/reports/trial-balance?asOf=2026-12-31").expect(200);

    // Bank 1,000 + 50,000 − 12,000 + 20,000 + 3,000 − 3,000 = 59,000; sales 1,000 + 20,000 = 21,000.
    expect(
      body.rows.map((row: { code: string; debit: string; credit: string }) => [row.code, row.debit, row.credit])
    ).toEqual([
      ["1930", "59000.0000", "0.0000"],
      ["2081", "0.0000", "50000.0000"],
      ["2890", "0.0000", "1050.0000"],
      ["3001", "0.0000", "21000.0000"],
      ["5010", "12000.0000", "0.0000"],
      ["5420", "1050.0000", "0.0000"],
    ]);

    expect(body).toMatchObject({ totalDebits: "72050.0000", totalCredits: "72050.0000", difference: "0.0000" });
  });

  it("shows only what was posted on or before the date", async () => {
    const { body } = await context.api.get("/api/reports/trial-balance?asOf=2026-01-31").expect(200);

    expect(body.rows.map((row: { code: string }) => row.code)).toEqual(["1930", "2081", "3001"]);
    expect(body.difference).toBe("0.0000");
  });
});

describe("income statement", () => {
  it("covers only the period: last year's sale and the reversed sale don't count", async () => {
    const { body } = await context.api.get("/api/reports/income-statement?from=2026-01-01&to=2026-12-31").expect(200);

    expect(body.revenue.total).toBe("20000.0000");
    expect(body.expenses.total).toBe("13050.0000");
    expect(body.netIncome).toBe("6950.0000");
  });

  it("covers the month of its end date by default", async () => {
    const { body } = await context.api.get("/api/reports/income-statement?to=2026-02-28").expect(200);

    // February only: sales 20,000, rent 12,000.
    expect(body).toMatchObject({ from: "2026-02-01", to: "2026-02-28", netIncome: "8000.0000" });
  });

  it("rejects a period that ends before it starts", async () => {
    await context.api.get("/api/reports/income-statement?from=2026-12-31&to=2026-01-01").expect(400);
  });

  it("rejects a start date after today when the end date is left out", async () => {
    const { body } = await context.api.get(`/api/reports/income-statement?from=${FUTURE_DATE}`).expect(422);

    expect(body.errors).toEqual([expect.objectContaining({ field: "from" })]);
  });
});

describe("balance sheet", () => {
  it("adds all profit so far as current earnings, so assets equal liabilities plus equity", async () => {
    const { body } = await context.api.get("/api/reports/balance-sheet?asOf=2026-12-31").expect(200);

    // Current earnings = all revenue (21,000) − all expenses (13,050) = 7,950, last year's sale included.
    expect(body).toMatchObject({
      currentEarnings: "7950.0000",
      totalEquity: "57950.0000",
      totalLiabilitiesAndEquity: "59000.0000",
      difference: "0.0000",
    });

    expect(body.assets.total).toBe("59000.0000");
    expect(body.liabilities.total).toBe("1050.0000");
  });
});

describe("account ledger", () => {
  it("lists the account's posted lines oldest first with a running balance", async () => {
    const { body } = await context.api
      .get(`/api/accounts/${accounts.bank}/ledger?from=2025-01-01&to=2026-12-31`)
      .expect(200);

    expect(body.lines.map((line: { balance: string }) => line.balance)).toEqual([
      "1000.0000",
      "51000.0000",
      "39000.0000",
      "59000.0000",
      "62000.0000",
      "59000.0000",
    ]);

    expect(body).toMatchObject({ openingBalance: "0.0000", closingBalance: "59000.0000", total: 6 });
    expect(body.lines[2]).toMatchObject({ side: "credit", amount: "12000.0000", description: "Rent February" });
  });

  it("keeps the running balance right on later pages and from a start date", async () => {
    const page = await context.api
      .get(`/api/accounts/${accounts.bank}/ledger?from=2025-01-01&to=2026-12-31&page=2&pageSize=2`)
      .expect(200);

    expect(page.body.lines.map((line: { balance: string }) => line.balance)).toEqual(["39000.0000", "59000.0000"]);

    const fromFebruary = await context.api
      .get(`/api/accounts/${accounts.bank}/ledger?from=2026-02-01&to=2026-12-31`)
      .expect(200);

    // From February: in 20,000 + 3,000, out 12,000 + 3,000 (the reversal); 51,000 + 23,000 − 15,000 = 59,000.
    expect(fromFebruary.body).toMatchObject({
      openingBalance: "51000.0000",
      closingBalance: "59000.0000",
      periodDebits: "23000.0000",
      periodCredits: "15000.0000",
      total: 4,
    });

    expect(fromFebruary.body.lines[0].balance).toBe("39000.0000");
  });

  it("grows a liability with credits, in the base currency", async () => {
    const { body } = await context.api
      .get(`/api/accounts/${accounts.card}/ledger?from=2025-01-01&to=2026-12-31`)
      .expect(200);

    expect(body.lines).toEqual([
      expect.objectContaining({ side: "credit", amount: "1050.0000", balance: "1050.0000" }),
    ]);
  });

  it("starts on the 1st of the month by default, with everything before in the opening balance", async () => {
    const { body } = await context.api.get(`/api/accounts/${accounts.bank}/ledger?to=2026-02-28`).expect(200);

    // Before Feb 1: 1,000 + 50,000 = 51,000; in February: −12,000 rent, +20,000 sales.
    expect(body).toMatchObject({ from: "2026-02-01", to: "2026-02-28", openingBalance: "51000.0000", total: 2 });
    expect(body.closingBalance).toBe("59000.0000");
  });

  it("answers 404 for another user's account and 400 for a bad id or period", async () => {
    await otherUser.api.get(`/api/accounts/${accounts.bank}/ledger`).expect(404);
    await context.api.get("/api/accounts/not-a-uuid/ledger").expect(400);
    await context.api.get(`/api/accounts/${accounts.bank}/ledger?from=2026-12-31&to=2026-01-01`).expect(400);
    await context.api.get(`/api/accounts/${accounts.bank}/ledger?from=${FUTURE_DATE}`).expect(422);
  });
});
