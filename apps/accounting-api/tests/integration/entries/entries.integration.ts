import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";
import { readStoredEntries } from "./helpers/readStoredEntries.ts";

let context: TestContext;
let otherUser: TestContext;
const accounts: Record<string, string> = {};

const createAccount = async (api: TestContext["api"], body: object) =>
  (await api.post("/api/accounts").send(body)).body.id;

const sendEntry = (body: object, key: string = randomUUID()) =>
  context.api.post("/api/entries").set("idempotency-key", key).send(body);

const sendDraft = (body: object) =>
  context.api.post("/api/entries/drafts").set("idempotency-key", randomUUID()).send(body);

const buildRentLines = (debit: string, credit: string) => [
  { accountId: accounts.rent, side: "debit", amount: debit },
  { accountId: accounts.bank, side: "credit", amount: credit },
];

beforeAll(async () => {
  context = await createTestContext();
  otherUser = await createTestContext();
  accounts.bank = await createAccount(context.api, { code: "1930", name: "Business bank account", type: "asset" });
  accounts.rent = await createAccount(context.api, { code: "5010", name: "Rent", type: "expense" });
  accounts.sales = await createAccount(context.api, { code: "3001", name: "Sales", type: "revenue" });

  accounts.euroBank = await createAccount(context.api, {
    code: "1931",
    name: "EUR account",
    type: "asset",
    currency: "EUR",
  });

  accounts.othersBank = await createAccount(otherUser.api, { code: "1930", name: "Bank", type: "asset" });
});

afterAll(async () => {
  await context.close();
  await otherUser.close();
});

describe("POST /api/entries", () => {
  it("requires an Idempotency-Key so money is never posted twice", async () => {
    const response = await context.api
      .post("/api/entries")
      .send({ date: "2026-11-12", description: "Rent", lines: buildRentLines("2000", "2000") })
      .expect(428);

    expect(response.body.title).toBe("Idempotency-Key required");
  });

  it("creates and posts a balanced entry in one call", async () => {
    const response = await sendEntry({
      date: "2026-11-12",
      description: "Office rent November",
      lines: buildRentLines("2000", "2000"),
    }).expect(201);

    expect(response.body).toMatchObject({
      status: "posted",
      currency: "SEK",
      exchangeRate: "1.00000000",
      total: "2000.0000",
    });

    expect(response.body.number).toMatch(/^JE-\d+$/);
    expect(response.body.lines.map((line: { side: string }) => line.side)).toEqual(["debit", "credit"]);
  });

  it("rejects posting an unbalanced entry and saves nothing", async () => {
    const response = await sendEntry({
      date: "2026-11-12",
      description: "Unbalanced",
      lines: buildRentLines("2000", "1500"),
    }).expect(422);

    expect(response.body.detail).toContain("must be equal");

    const stored = await readStoredEntries({ context, description: "Unbalanced" });

    expect(stored).toEqual([]);
  });

  it("saves an unbalanced entry only as a draft", async () => {
    const draft = await sendDraft({
      date: "2026-11-12",
      description: "Half done",
      lines: buildRentLines("10", "5"),
    }).expect(201);

    expect(draft.body.status).toBe("draft");
  });

  it("rejects an entry with one line", async () => {
    const response = await sendEntry({
      date: "2026-11-12",
      description: "One line",
      lines: [{ accountId: accounts.rent, side: "debit", amount: "10" }],
    }).expect(400);

    expect(response.body.errors[0].field).toBe("lines");
  });

  it("rejects another user's account", async () => {
    const response = await sendEntry({
      date: "2026-11-12",
      description: "Wrong books",
      lines: [
        { accountId: accounts.rent, side: "debit", amount: "10" },
        { accountId: accounts.othersBank, side: "credit", amount: "10" },
      ],
    }).expect(422);

    expect(response.body.errors).toEqual([{ field: "lines.1.accountId", message: "Choose one of your accounts" }]);
  });

  it("handles foreign currency: the stored rate on the entry's date, account in the entry or base currency", async () => {
    const euroLines = [
      { accountId: accounts.euroBank, side: "debit", amount: "800" },
      { accountId: accounts.sales, side: "credit", amount: "800" },
    ];

    // A rate sent by the client is ignored: the seeded EUR rate (11.50 from 2020) is used.
    const posted = await sendEntry({
      date: "2026-02-04",
      description: "Berlin client",
      currency: "EUR",
      exchangeRate: "2",
      lines: euroLines,
    }).expect(201);

    expect(posted.body).toMatchObject({ currency: "EUR", exchangeRate: "11.50000000", status: "posted" });

    const [stored] = await readStoredEntries({ context, description: "Berlin client" });

    expect(stored).toMatchObject({ currency: "EUR", exchangeRate: "11.50000000" });
    expect(stored.lines.map((line) => line.amount)).toEqual(["800.0000", "800.0000"]);

    const beforeAnyRate = await sendEntry({
      date: "2019-06-01",
      description: "EUR before any rate",
      currency: "EUR",
      lines: euroLines,
    }).expect(422);

    expect(beforeAnyRate.body.errors).toEqual([{ field: "currency", message: "No stored rate for EUR on this date" }]);

    await sendEntry({ date: "2026-02-04", description: "EUR account in SEK entry", lines: euroLines }).expect(422);
  });

  it("replays a retried request instead of posting twice", async () => {
    const body = { date: "2026-11-12", description: "Retried rent", lines: buildRentLines("100", "100") };
    const first = await sendEntry(body, "entry-retry-0001").expect(201);
    const retry = await sendEntry(body, "entry-retry-0001").expect(201);

    expect(retry.body.id).toBe(first.body.id);

    const list = await context.api.get("/api/entries").query({ search: "Retried rent" });

    expect(list.body.total).toBe(1);
  });
});

describe("drafts, posting and reversing", () => {
  it("keeps an unbalanced draft, refuses to post it, then posts it once fixed lines exist", async () => {
    const draft = await sendDraft({
      date: "2026-11-10",
      description: "Draft rent",
      lines: buildRentLines("300", "200"),
    }).expect(201);

    expect(draft.body.status).toBe("draft");

    await context.api.post(`/api/entries/${draft.body.id}/post`).set("idempotency-key", randomUUID()).expect(422);

    const balanced = await sendDraft({
      date: "2026-11-10",
      description: "Draft ok",
      lines: buildRentLines("300", "300"),
    }).expect(201);
    const posted = await context.api
      .post(`/api/entries/${balanced.body.id}/post`)
      .set("idempotency-key", randomUUID())
      .expect(200);

    expect(posted.body.status).toBe("posted");

    const stored = await readStoredEntries({ context, description: "Draft ok" });

    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ id: balanced.body.id, status: "posted", postedAt: expect.any(Date) });

    await context.api.post(`/api/entries/${balanced.body.id}/post`).set("idempotency-key", randomUUID()).expect(409);
  });

  it("reverses a posted entry once, with every side swapped", async () => {
    const original = await sendEntry({
      date: "2026-11-01",
      description: "Rent paid twice",
      lines: buildRentLines("4800", "4800"),
    }).expect(201);
    const reversal = await context.api
      .post(`/api/entries/${original.body.id}/reverse`)
      .set("idempotency-key", randomUUID())
      .send({ date: "2026-11-12" })
      .expect(201);

    expect(reversal.body).toMatchObject({ status: "posted", reversesId: original.body.id, date: "2026-11-12" });
    expect(reversal.body.description).toBe(`Reversal of ${original.body.number}`);
    expect(reversal.body.lines.map((line: { side: string }) => line.side)).toEqual(["credit", "debit"]);

    const reloaded = await context.api.get(`/api/entries/${original.body.id}`).expect(200);

    expect(reloaded.body).toMatchObject({ status: "posted", reversedById: reversal.body.id });

    const [storedOriginal] = await readStoredEntries({ context, description: "Rent paid twice" });
    const [storedReversal] = await readStoredEntries({ context, description: reversal.body.description });

    expect(storedOriginal.lines).toEqual([
      { accountId: accounts.rent, side: "debit", amount: "4800.0000" },
      { accountId: accounts.bank, side: "credit", amount: "4800.0000" },
    ]);

    expect(storedReversal).toMatchObject({ reversesId: original.body.id, status: "posted" });

    expect(storedReversal.lines).toEqual([
      { accountId: accounts.rent, side: "credit", amount: "4800.0000" },
      { accountId: accounts.bank, side: "debit", amount: "4800.0000" },
    ]);

    await context.api.post(`/api/entries/${original.body.id}/reverse`).set("idempotency-key", randomUUID()).expect(409);

    const postedList = await context.api.get("/api/entries").query({ status: "posted" });
    const postedIds = postedList.body.items.map((entry: { id: string }) => entry.id);

    expect(postedIds).toEqual(expect.arrayContaining([original.body.id, reversal.body.id]));
  });

  it("refuses to reverse a draft and answers 404 for unknown entries", async () => {
    const draft = await sendDraft({
      date: "2026-11-10",
      description: "Just a draft",
      lines: buildRentLines("1", "1"),
    }).expect(201);

    await context.api.post(`/api/entries/${draft.body.id}/reverse`).set("idempotency-key", randomUUID()).expect(422);

    await context.api.get(`/api/entries/${randomUUID()}`).expect(404);
    await context.api.get("/api/entries/not-a-uuid").expect(400);
  });
});

describe("the books as a whole", () => {
  it("keep debits equal to credits and Assets = Liabilities + Equity + Revenue − Expenses, in base currency", async () => {
    await createAccount(context.api, { code: "2440", name: "Accounts payable", type: "liability" });

    const result = await context.pool.query(
      `SELECT
         sum(CASE WHEN l.side = 'debit' THEN l.amount * e.exchange_rate ELSE 0 END) AS debits,
         sum(CASE WHEN l.side = 'credit' THEN l.amount * e.exchange_rate ELSE 0 END) AS credits,
         sum(CASE WHEN a.type = 'asset' THEN signed ELSE 0 END) AS assets,
         sum(CASE WHEN a.type = 'liability' THEN -signed ELSE 0 END) AS liabilities,
         sum(CASE WHEN a.type = 'equity' THEN -signed ELSE 0 END) AS equity,
         sum(CASE WHEN a.type = 'revenue' THEN -signed ELSE 0 END) AS revenue,
         sum(CASE WHEN a.type = 'expense' THEN signed ELSE 0 END) AS expenses
       FROM ledger.journal_lines l
       JOIN ledger.journal_entries e ON e.id = l.entry_id
       JOIN ledger.accounts a ON a.id = l.account_id
       CROSS JOIN LATERAL (SELECT CASE WHEN l.side = 'debit' THEN 1 ELSE -1 END * l.amount * e.exchange_rate AS signed) s
       WHERE e.user_id = $1 AND e.status = 'posted'`,
      [context.userId]
    );
    const books = result.rows[0];

    expect(Number(books.debits)).toBeGreaterThan(0);
    expect(books.debits).toBe(books.credits);

    const left = await context.pool.query("SELECT $1::numeric AS value", [books.assets]);
    const right = await context.pool.query("SELECT $1::numeric + $2::numeric + $3::numeric - $4::numeric AS value", [
      books.liabilities,
      books.equity,
      books.revenue,
      books.expenses,
    ]);

    expect(left.rows[0].value).toBe(right.rows[0].value);
  });
});
