import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

// One user's books from January to March 2026, read as of March 16: this month so far is March 1–16, compared with
// February 1–16. The expected figures are worked out by hand in the comments.
let context: TestContext;
let otherUser: TestContext;
const accounts: Record<string, string> = {};
const AS_OF = "2026-03-16";

const createAccount = async (body: object) => (await context.api.post("/api/accounts").send(body).expect(201)).body.id;

const sendEntry = async (path: string, body: object) =>
  (await context.api.post(path).set("idempotency-key", randomUUID()).send(body).expect(201)).body;

const buildLines = (debitAccount: string, creditAccount: string, amount: string) => [
  { accountId: accounts[debitAccount], side: "debit", amount },
  { accountId: accounts[creditAccount], side: "credit", amount },
];

const postEntry = (date: string, lines: object[]) => sendEntry("/api/entries", { date, description: "Test", lines });

beforeAll(async () => {
  context = await createTestContext();
  otherUser = await createTestContext();

  accounts.receivable = await createAccount({ code: "1510", name: "Accounts receivable", type: "asset" });
  accounts.bank = await createAccount({ code: "1930", name: "Bank", type: "asset" });
  accounts.card = await createAccount({ code: "2890", name: "Company card", type: "liability" });
  accounts.capital = await createAccount({ code: "2081", name: "Share capital", type: "equity" });
  accounts.sales = await createAccount({ code: "3001", name: "Sales", type: "revenue" });
  accounts.rent = await createAccount({ code: "5010", name: "Rent", type: "expense" });
  accounts.software = await createAccount({ code: "5420", name: "Software", type: "expense" });

  await postEntry("2026-01-02", buildLines("bank", "capital", "50000"));
  await postEntry("2026-02-01", buildLines("rent", "bank", "12000"));
  await postEntry("2026-02-10", buildLines("bank", "sales", "20000"));
  await postEntry("2026-03-01", buildLines("rent", "bank", "12000"));
  await postEntry("2026-03-05", buildLines("software", "card", "2000"));
  await postEntry("2026-03-10", buildLines("bank", "sales", "15000"));
  await postEntry("2026-03-12", buildLines("receivable", "sales", "500"));

  // Neither counts: a draft, and an entry after the day the dashboard is read.
  await sendEntry("/api/entries/drafts", {
    date: "2026-03-14",
    description: "Draft",
    lines: buildLines("rent", "bank", "9999"),
  });

  await postEntry("2026-03-20", buildLines("bank", "sales", "7777"));

  // Another user's sale on the same days must not show anywhere.
  const otherBank = (await otherUser.api.post("/api/accounts").send({ code: "1930", name: "Bank", type: "asset" })).body
    .id;
  const otherSales = (await otherUser.api.post("/api/accounts").send({ code: "3001", name: "Sales", type: "revenue" }))
    .body.id;

  await otherUser.api
    .post("/api/entries")
    .set("idempotency-key", randomUUID())
    .send({
      date: "2026-03-02",
      description: "Another user's sale",
      lines: [
        { accountId: otherBank, side: "debit", amount: "99999" },
        { accountId: otherSales, side: "credit", amount: "99999" },
      ],
    })
    .expect(201);
});

afterAll(async () => {
  await Promise.all([context.close(), otherUser.close()]);
});

describe("GET /api/dashboard/summary", () => {
  it("compares this month so far with the same days last month", async () => {
    const { body: summary } = await context.api.get(`/api/dashboard/summary?asOf=${AS_OF}`).expect(200);

    expect(summary.period).toEqual({
      from: "2026-03-01",
      to: AS_OF,
      compareFrom: "2026-02-01",
      compareTo: "2026-02-16",
    });

    // Cash: 50,000 − 12,000 + 20,000 − 12,000 + 15,000 = 61,000, against 58,000 at the end of February.
    expect(summary.keyFigures.cash).toEqual({
      amount: "61000.0000",
      previous: "58000.0000",
      change: "3000.0000",
      changePercent: "5.2",
    });

    // Revenue 15,000 + 500 against 20,000; expenses 12,000 + 2,000 against 12,000.
    expect(summary.keyFigures.revenue).toMatchObject({ amount: "15500.0000", previous: "20000.0000" });
    expect(summary.keyFigures.expenses).toMatchObject({ amount: "14000.0000", previous: "12000.0000" });
    expect(summary.keyFigures.netIncome).toMatchObject({ amount: "1500.0000", previous: "8000.0000" });
    expect(summary.biggestChange).toMatchObject({ code: "3001", change: "-4500.0000" });
  });

  it("works out health from the six whole months before this one, and counts drafts", async () => {
    const { body: summary } = await context.api.get(`/api/dashboard/summary?asOf=${AS_OF}`).expect(200);

    // September to February: only February had activity, a profit of 8,000, so 8,000 / 6 a month.
    expect(summary.health).toEqual({
      averageMonthlyNet: "1333.3333",
      profitMarginPercent: "40.0",
      runwayMonths: null,
      owedToYou: "500.0000",
      youOwe: "2000.0000",
      draftCount: 1,
    });

    expect(summary.yearToDate).toMatchObject({ revenue: "35500.0000", expenses: "26000.0000", netIncome: "9500.0000" });
  });
});

describe("GET /api/dashboard/trends", () => {
  it("gives each month's figures and cash at its end, the current month up to today", async () => {
    const { body: trends } = await context.api.get(`/api/dashboard/trends?asOf=${AS_OF}&months=3`).expect(200);

    expect(
      trends.months.map(({ month, to, revenue, expenses, cashIn, cashOut, cashAtEnd }: Record<string, string>) => [
        month,
        to,
        revenue,
        expenses,
        cashIn,
        cashOut,
        cashAtEnd,
      ])
    ).toEqual([
      ["2026-01", "2026-01-31", "0.0000", "0.0000", "50000.0000", "0.0000", "50000.0000"],
      ["2026-02", "2026-02-28", "20000.0000", "12000.0000", "20000.0000", "12000.0000", "58000.0000"],
      ["2026-03", AS_OF, "15500.0000", "14000.0000", "15000.0000", "12000.0000", "61000.0000"],
    ]);
  });

  it("refuses more months than it allows", async () => {
    const { body: problem } = await context.api.get("/api/dashboard/trends?months=99").expect(400);

    expect(problem.errors).toEqual([expect.objectContaining({ field: "months" })]);
  });
});

describe("GET /api/dashboard/accounts", () => {
  it("groups balances, and what you have equals what you owe plus the owner's money", async () => {
    const { body: dashboardAccounts } = await context.api.get(`/api/dashboard/accounts?asOf=${AS_OF}`).expect(200);

    expect(dashboardAccounts.assets.map(({ code, balance }: Record<string, string>) => [code, balance])).toEqual([
      ["1510", "500.0000"],
      ["1930", "61000.0000"],
    ]);

    expect(dashboardAccounts.liabilities.map(({ code, balance }: Record<string, string>) => [code, balance])).toEqual([
      ["2890", "2000.0000"],
    ]);

    expect(dashboardAccounts.equity.map(({ code, balance }: Record<string, string>) => [code, balance])).toEqual([
      ["2081", "50000.0000"],
    ]);

    // 61,500 = 2,000 + 50,000 + 9,500
    expect(dashboardAccounts.profitSoFar).toEqual({ balance: "9500.0000", change: "1500.0000" });

    expect(dashboardAccounts.topExpenses.map(({ code, change }: Record<string, string>) => [code, change])).toEqual([
      ["5010", "0.0000"],
      ["5420", "2000.0000"],
    ]);
  });
});
