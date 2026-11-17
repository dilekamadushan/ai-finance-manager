import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

let context: TestContext;
let otherUser: TestContext;
const entries: Record<string, { id: string; number: string }> = {};

const createAccount = async (api: TestContext["api"], body: object) =>
  (await api.post("/api/accounts").send(body)).body.id as string;

const sendEntry = async (path: string, body: object) =>
  (await context.api.post(path).set("idempotency-key", randomUUID()).send(body).expect(201)).body;

const getIds = (body: { items: { id: string }[] }) => body.items.map((entry) => entry.id);

beforeAll(async () => {
  context = await createTestContext();
  otherUser = await createTestContext();

  const bank = await createAccount(context.api, { code: "1930", name: "Bank", type: "asset" });
  const rent = await createAccount(context.api, { code: "5010", name: "Rent", type: "expense" });
  const sales = await createAccount(context.api, { code: "3001", name: "Sales", type: "revenue" });
  const othersBank = await createAccount(otherUser.api, { code: "1930", name: "Bank", type: "asset" });
  const othersSales = await createAccount(otherUser.api, { code: "3001", name: "Sales", type: "revenue" });

  entries.rent = await sendEntry("/api/entries", {
    date: "2026-11-01",
    description: "Office rent November",
    lines: [
      { accountId: rent, side: "debit", amount: "12000" },
      { accountId: bank, side: "credit", amount: "12000" },
    ],
  });

  entries.sales = await sendEntry("/api/entries", {
    date: "2026-11-05",
    description: "Web shop sales",
    lines: [
      { accountId: bank, side: "debit", amount: "8750.50" },
      { accountId: sales, side: "credit", amount: "8750.50" },
    ],
  });

  entries.draft = await sendEntry("/api/entries/drafts", {
    date: "2026-11-10",
    description: "Ad campaign, waiting for the invoice",
    lines: [
      { accountId: rent, side: "debit", amount: "4200" },
      { accountId: bank, side: "credit", amount: "4200" },
    ],
  });

  entries.others = await (
    await otherUser.api
      .post("/api/entries")
      .set("idempotency-key", randomUUID())
      .send({
        date: "2026-11-06",
        description: "Office rent for someone else",
        lines: [
          { accountId: othersBank, side: "debit", amount: "1" },
          { accountId: othersSales, side: "credit", amount: "1" },
        ],
      })
  ).body;
});

afterAll(async () => {
  await context.close();
  await otherUser.close();
});

describe("GET /api/entries", () => {
  it("lists only the user's entries, newest first, with lines and totals", async () => {
    const response = await context.api.get("/api/entries").expect(200);

    expect(response.body).toMatchObject({ total: 3, page: 1 });
    expect(getIds(response.body)).toEqual([entries.draft.id, entries.sales.id, entries.rent.id]);
    expect(response.body.items[1]).toMatchObject({ total: "8750.5000", currency: "SEK", status: "posted" });
    expect(response.body.items[1].lines).toHaveLength(2);
  });

  it("searches descriptions without case and finds an entry by its number", async () => {
    const byDescription = await context.api.get("/api/entries").query({ search: "OFFICE RENT" }).expect(200);
    const byNumber = await context.api
      .get("/api/entries")
      .query({ search: entries.sales.number.replace("JE-", "") })
      .expect(200);

    expect(getIds(byDescription.body)).toEqual([entries.rent.id]);
    expect(getIds(byNumber.body)).toEqual([entries.sales.id]);
  });

  it("filters by status", async () => {
    const drafts = await context.api.get("/api/entries").query({ status: "draft" }).expect(200);
    const posted = await context.api.get("/api/entries").query({ status: "posted" }).expect(200);

    expect(getIds(drafts.body)).toEqual([entries.draft.id]);
    expect(getIds(posted.body)).toEqual([entries.sales.id, entries.rent.id]);
  });

  it("filters by entry date, both days included, and refuses a period that ends before it starts", async () => {
    const fromSales = await context.api.get("/api/entries").query({ from: "2026-11-05", to: "2026-11-09" }).expect(200);
    const untilRent = await context.api.get("/api/entries").query({ to: "2026-11-01" }).expect(200);

    expect(getIds(fromSales.body)).toEqual([entries.sales.id]);
    expect(getIds(untilRent.body)).toEqual([entries.rent.id]);

    await context.api.get("/api/entries").query({ from: "2026-11-09", to: "2026-11-05" }).expect(400);
  });

  it("pages through the results and reports the total", async () => {
    const secondPage = await context.api.get("/api/entries").query({ page: 2, pageSize: 2 }).expect(200);

    expect(secondPage.body).toMatchObject({ total: 3, page: 2, pageSize: 2 });
    expect(getIds(secondPage.body)).toEqual([entries.rent.id]);
  });

  it("rejects an unknown status and a page size above the maximum", async () => {
    const badStatus = await context.api.get("/api/entries").query({ status: "flagged" }).expect(400);

    expect(badStatus.body.errors[0].field).toBe("status");

    await context.api.get("/api/entries").query({ pageSize: 1000 }).expect(400);
  });
});

describe("GET /api/entries/:entryId", () => {
  it("returns one entry with its lines", async () => {
    const response = await context.api.get(`/api/entries/${entries.rent.id}`).expect(200);

    expect(response.body).toMatchObject({
      id: entries.rent.id,
      date: "2026-11-01",
      description: "Office rent November",
      total: "12000.0000",
      reversesId: null,
      reversedById: null,
      recurringTransactionId: null,
    });

    expect(response.body.lines.map((line: { side: string }) => line.side)).toEqual(["debit", "credit"]);
  });

  it("answers 404 for another user's entry", async () => {
    await context.api.get(`/api/entries/${entries.others.id}`).expect(404);
  });
});
