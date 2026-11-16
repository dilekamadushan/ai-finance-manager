import { randomInt } from "node:crypto";
import { DEMO_USER_ID } from "@spiich/shared";
import { eq } from "drizzle-orm";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountsTable } from "../../../src/db/schema/index.ts";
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
