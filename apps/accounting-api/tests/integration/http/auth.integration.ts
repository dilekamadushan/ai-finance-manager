import { randomInt } from "node:crypto";
import { DEMO_USER_ID } from "@spiich/shared";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountsTable } from "../../../src/db/schema/index.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../helpers/constants.ts";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.close();
});

describe("auth middleware", () => {
  it("acts as the demo user when no token is sent", async () => {
    const code = String(randomInt(100_000, 999_999));
    const created = await request(context.app)
      .post("/api/accounts")
      .send({ code, name: `Demo account ${code}`, type: "asset" })
      .expect(201);
    const [row] = await context.dbClient
      .select({ userId: accountsTable.userId })
      .from(accountsTable)
      .where(eq(accountsTable.id, created.body.id));

    expect(row?.userId).toBe(DEMO_USER_ID);
  });

  it("uses the user from the token when one is sent", async () => {
    const created = await context.api
      .post("/api/accounts")
      .send({ code: "1910", name: "Cash", type: "asset" })
      .expect(201);
    const [row] = await context.dbClient
      .select({ userId: accountsTable.userId })
      .from(accountsTable)
      .where(eq(accountsTable.id, created.body.id));

    expect(row?.userId).toBe(context.userId);
  });

  it("answers 401 for a token it can't read", async () => {
    const response = await request(context.app)
      .get("/api/accounts")
      .set("authorization", "Bearer not-a-token")
      .expect(401);

    expect(response.body.title).toBe("Unauthorized");
  });
});

describe("a service calling with the accounting API key", () => {
  it("acts for the user named in X-User-Id, not the demo user", async () => {
    const code = String(randomInt(100_000, 999_999));
    const created = await request(context.app)
      .post("/api/accounts")
      .set("x-accounting-api-key", TEST_ACCOUNTING_API_KEY)
      .set("x-user-id", context.userId)
      .send({ code, name: `Service account ${code}`, type: "asset" })
      .expect(201);
    const [row] = await context.dbClient
      .select({ userId: accountsTable.userId })
      .from(accountsTable)
      .where(eq(accountsTable.id, created.body.id));

    expect(row?.userId).toBe(context.userId);
  });

  it("answers 401 for a wrong key, even with a user", async () => {
    const response = await request(context.app)
      .get("/api/accounts")
      .set("x-accounting-api-key", "not-the-service-key-not-the-service-key")
      .set("x-user-id", context.userId)
      .expect(401);

    expect(response.body.detail).toBe("The API key is not valid.");
  });

  it("answers 400 when the key comes without the user it acts for", async () => {
    await request(context.app).get("/api/accounts").set("x-accounting-api-key", TEST_ACCOUNTING_API_KEY).expect(400);

    await request(context.app)
      .get("/api/accounts")
      .set("x-accounting-api-key", TEST_ACCOUNTING_API_KEY)
      .set("x-user-id", "not-a-uuid")
      .expect(400);
  });

  it("ignores X-User-Id without the key: a user's token can't act for someone else", async () => {
    const response = await context.api.get("/api/accounts").set("x-user-id", DEMO_USER_ID).expect(200);

    // 1930 is in the demo user's chart only; the test user's own token decides whose accounts these are.
    expect(response.body.map((account: { code: string }) => account.code)).not.toContain("1930");
  });
});

describe("GET /internal/users", () => {
  it("lists every user, the test user included, for a service with the key", async () => {
    const response = await request(context.app)
      .get("/internal/users")
      .set("x-accounting-api-key", TEST_ACCOUNTING_API_KEY)
      .expect(200);
    const userIds = response.body.items.map((user: { id: string }) => user.id);

    expect(userIds).toEqual(expect.arrayContaining([DEMO_USER_ID, context.userId]));
  });

  it("answers 401 without the key, also to a user with a token", async () => {
    await request(context.app).get("/internal/users").expect(401);
    await context.api.get("/internal/users").expect(401);
  });
});
