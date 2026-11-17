import { randomUUID } from "node:crypto";
import { getTodayIsoDate } from "@spiich/shared";
import { pino } from "pino";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runDueRecurringTransactions } from "../../../src/services/recurringTransactionRunsService.ts";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";
import { insertTestRecurringTransaction } from "./helpers/insertTestRecurringTransaction.ts";

// The schedule's runner, called with a chosen "today"; each recurring transaction has its own description.
let context: TestContext;
const accounts: Record<string, string> = {};
const logger = pino({ level: "silent" });

const createAccount = async (body: object) => (await context.api.post("/api/accounts").send(body).expect(201)).body.id;

const buildLines = (amount: string, creditAccount = "bank") => [
  { accountId: accounts.supplies!, side: "debit" as const, amount },
  { accountId: accounts[creditAccount]!, side: "credit" as const, amount },
];

const runSchedule = (today: string) => runDueRecurringTransactions({ dbClient: context.dbClient, logger, today });

const listDrafts = async (description: string) => {
  const { body } = await context.api
    .get(`/api/entries?search=${encodeURIComponent(description)}&status=draft&page=1&pageSize=50`)
    .expect(200);

  return (body.items as { date: string; exchangeRate: string; recurringTransactionId: string }[]).sort(
    (first, second) => first.date.localeCompare(second.date)
  );
};

const findRecurringTransaction = async (recurringTransactionId: string) => {
  const { body } = await context.api.get("/api/recurring-transactions").expect(200);

  return (body as { id: string; status: string; nextRunDate: string | null }[]).find(
    (recurringTransaction) => recurringTransaction.id === recurringTransactionId
  );
};

beforeAll(async () => {
  context = await createTestContext();

  accounts.bank = await createAccount({ code: "1930", name: "Bank", type: "asset" });
  accounts.euro = await createAccount({ code: "1940", name: "Euro account", type: "asset", currency: "EUR" });
  accounts.supplies = await createAccount({ code: "5410", name: "Supplies", type: "expense" });
});

afterAll(async () => {
  await context.close();
});

describe("scheduled recurring transaction runs", () => {
  it("saves a linked draft for every run due, and never a second one for the same date", async () => {
    const description = `Weekly ${randomUUID()}`;
    const recurringTransactionId = await insertTestRecurringTransaction({
      context,
      description,
      currency: "SEK",
      frequency: "weekly",
      startDate: "2026-01-05",
      lines: buildLines("100"),
    });

    await runSchedule("2026-01-19");
    await runSchedule("2026-01-19");

    const drafts = await listDrafts(description);

    expect(drafts.map((draft) => draft.date)).toEqual(["2026-01-05", "2026-01-12", "2026-01-19"]);
    expect(drafts.every((draft) => draft.recurringTransactionId === recurringTransactionId)).toBe(true);
    expect((await findRecurringTransaction(recurringTransactionId))?.nextRunDate).toBe("2026-01-26");
  });

  it("runs monthly on the start date's day, or the last day of a shorter month", async () => {
    const description = `Month end ${randomUUID()}`;

    await insertTestRecurringTransaction({
      context,
      description,
      currency: "SEK",
      frequency: "monthly",
      startDate: "2026-01-31",
      lines: buildLines("50"),
    });

    await runSchedule("2026-03-31");

    expect((await listDrafts(description)).map((draft) => draft.date)).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-31",
    ]);
  });

  it("stops at the end date and then shows as finished", async () => {
    const description = `Ending ${randomUUID()}`;
    const recurringTransactionId = await insertTestRecurringTransaction({
      context,
      description,
      currency: "SEK",
      frequency: "monthly",
      startDate: "2026-01-01",
      endDate: "2026-02-15",
      lines: buildLines("75"),
    });

    await runSchedule("2026-06-01");

    expect((await listDrafts(description)).map((draft) => draft.date)).toEqual(["2026-01-01", "2026-02-01"]);

    expect(await findRecurringTransaction(recurringTransactionId)).toMatchObject({
      status: "finished",
      nextRunDate: null,
    });
  });

  it("gives each draft in another currency the rate in effect on its own date", async () => {
    const description = `Euro ${randomUUID()}`;

    await context.pool.query(
      `INSERT INTO ledger.exchange_rates (from_currency_id, to_currency_id, rate, effective_date)
       SELECT eur.id, sek.id, 12.0, DATE '2026-03-01' FROM ledger.currencies eur, ledger.currencies sek
        WHERE eur.code = 'EUR' AND sek.code = 'SEK' ON CONFLICT DO NOTHING`
    );

    await insertTestRecurringTransaction({
      context,
      description,
      currency: "EUR",
      frequency: "monthly",
      startDate: "2026-02-15",
      lines: buildLines("10", "euro"),
    });

    await runSchedule("2026-03-15");

    // The seed's EUR rate (11.50, from 2020) until 1 March, then 12.00.
    expect((await listDrafts(description)).map((draft) => [draft.date, draft.exchangeRate])).toEqual([
      ["2026-02-15", "11.50000000"],
      ["2026-03-15", "12.00000000"],
    ]);
  });

  it("skips a run with no rate on its date and keeps it due for the next run", async () => {
    const description = `No rate ${randomUUID()}`;
    const recurringTransactionId = await insertTestRecurringTransaction({
      context,
      description,
      currency: "EUR",
      frequency: "monthly",
      startDate: "2019-11-01",
      lines: buildLines("10", "euro"),
    });

    await runSchedule("2019-12-01");

    expect(await listDrafts(description)).toEqual([]);
    expect((await findRecurringTransaction(recurringTransactionId))?.nextRunDate).toBe("2019-11-01");
  });

  it("saves nothing while paused, and resuming skips the runs missed meanwhile", async () => {
    const description = `Paused ${randomUUID()}`;
    const recurringTransactionId = await insertTestRecurringTransaction({
      context,
      description,
      currency: "SEK",
      frequency: "weekly",
      startDate: "2026-01-05",
      lines: buildLines("20"),
    });

    await context.api
      .post(`/api/recurring-transactions/${recurringTransactionId}/pause`)
      .set("idempotency-key", randomUUID())
      .expect(200);

    await runSchedule("2026-01-19");

    expect(await listDrafts(description)).toEqual([]);

    const { body: resumed } = await context.api
      .post(`/api/recurring-transactions/${recurringTransactionId}/resume`)
      .set("idempotency-key", randomUUID())
      .expect(200);

    expect(resumed.status).toBe("active");
    expect((await listDrafts(description)).every((draft) => draft.date >= getTodayIsoDate())).toBe(true);
  });
});

describe("POST /api/recurring-transactions", () => {
  it("saves the draft due today straight away, without waiting for the schedule", async () => {
    const description = `Starts today ${randomUUID()}`;

    const { body: created } = await context.api
      .post("/api/recurring-transactions")
      .set("idempotency-key", randomUUID())
      .send({ description, frequency: "monthly", startDate: getTodayIsoDate(), lines: buildLines("30") })
      .expect(201);

    expect((await listDrafts(description)).map((draft) => draft.date)).toEqual([getTodayIsoDate()]);
    expect(created.nextRunDate > getTodayIsoDate()).toBe(true);
  });

  it("refuses lines that don't balance and an end date before the start", async () => {
    const base = { description: "Refused", frequency: "monthly", startDate: getTodayIsoDate() };

    await context.api
      .post("/api/recurring-transactions")
      .set("idempotency-key", randomUUID())
      .send({ ...base, lines: [buildLines("30")[0], buildLines("29")[1]] })
      .expect(422);

    await context.api
      .post("/api/recurring-transactions")
      .set("idempotency-key", randomUUID())
      .send({ ...base, endDate: "2020-01-01", lines: buildLines("30") })
      .expect(422);
  });
});
