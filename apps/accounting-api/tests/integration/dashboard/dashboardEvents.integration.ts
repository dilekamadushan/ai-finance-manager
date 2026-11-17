import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { ChangeListener } from "@spiich/db";
import { pino } from "pino";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { LEDGER_CHANGES_CHANNEL } from "../../../src/repositories/constants.ts";
import { TEST_DATABASE_URL } from "../../helpers/constants.ts";
import { createTestContext } from "../../helpers/createTestContext.ts";
import { createTestToken } from "../../helpers/createTestToken.ts";
import type { TestContext } from "../../helpers/types.ts";
import { openTestSseConnection } from "./helpers/openTestSseConnection.ts";
import type { TestSseConnection } from "./helpers/types.ts";

// A real listener on the test database: a notice is sent inside the write's transaction, so it arrives only after a
// commit. Each test ends with a write that does notify, then checks the count stays put.
const ledgerChanges = new ChangeListener({
  connectionString: TEST_DATABASE_URL,
  applicationName: "dashboard-events-tests",
  channel: LEDGER_CHANGES_CHANNEL,
  logger: pino({ level: "silent" }),
});
let context: TestContext;
let otherUser: TestContext;
let server: Server;
let stream: TestSseConnection;
const accounts: Record<string, string> = {};
const SETTLE_MS = 300;

const buildEntry = (amount: string) => ({
  date: "2026-03-02",
  description: "Rent",
  lines: [
    { accountId: accounts.rent, side: "debit", amount: "100" },
    { accountId: accounts.bank, side: "credit", amount },
  ],
});

/** Notices all look alike, so after reaching a count the stream must stay there: no extra notice was still coming. */
const assertEventCount = async (count: number) => {
  await expect.poll(() => stream.eventTypes.length).toBe(count);
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));

  expect(stream.eventTypes.length).toBe(count);
};

const sendEntry = (testContext: TestContext, path: string, body: object) =>
  testContext.api.post(path).set("idempotency-key", randomUUID()).send(body);

beforeAll(async () => {
  await ledgerChanges.start();

  context = await createTestContext({ ledgerChanges });
  otherUser = await createTestContext();
  server = context.app.listen(0);

  accounts.bank = (await context.api.post("/api/accounts").send({ code: "1930", name: "Bank", type: "asset" })).body.id;

  accounts.rent = (
    await context.api.post("/api/accounts").send({ code: "5010", name: "Rent", type: "expense" })
  ).body.id;

  stream = await openTestSseConnection({
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/dashboard/events`,
    token: createTestToken(context.userId),
  });
});

afterAll(async () => {
  stream.close();
  server.close();
  await Promise.all([ledgerChanges.close(), context.close(), otherUser.close()]);
});

describe("GET /api/dashboard/events", () => {
  it("sends ledger.changed once a posted entry is committed", async () => {
    await sendEntry(context, "/api/entries", buildEntry("100")).expect(201);

    await assertEventCount(1);

    expect(stream.eventTypes).toEqual(["ledger.changed"]);
  });

  it("sends nothing for a refused write, then one event for the next saved draft", async () => {
    const eventsBefore = stream.eventTypes.length;

    await sendEntry(context, "/api/entries", buildEntry("99")).expect(422);
    await sendEntry(context, "/api/entries/drafts", buildEntry("100")).expect(201);

    await assertEventCount(eventsBefore + 1);
  });

  it("sends nothing for another user's entry", async () => {
    const otherBank = (await otherUser.api.post("/api/accounts").send({ code: "1930", name: "Bank", type: "asset" }))
      .body.id;
    const otherRent = (await otherUser.api.post("/api/accounts").send({ code: "5010", name: "Rent", type: "expense" }))
      .body.id;
    const eventsBefore = stream.eventTypes.length;

    await sendEntry(otherUser, "/api/entries", {
      date: "2026-03-02",
      description: "Another user's rent",
      lines: [
        { accountId: otherRent, side: "debit", amount: "100" },
        { accountId: otherBank, side: "credit", amount: "100" },
      ],
    }).expect(201);

    await sendEntry(context, "/api/entries", buildEntry("100")).expect(201);

    await assertEventCount(eventsBefore + 1);
  });
});
