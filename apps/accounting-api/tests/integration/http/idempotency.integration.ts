import { and, eq } from "drizzle-orm";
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

describe("Idempotency-Key", () => {
  it("replays the first response for a retry instead of creating twice", async () => {
    const body = { code: "1510", name: "Accounts receivable", type: "asset" };
    const first = await context.api
      .post("/api/accounts")
      .set("idempotency-key", "retry-key-0001")
      .send(body)
      .expect(201);
    const retry = await context.api
      .post("/api/accounts")
      .set("idempotency-key", "retry-key-0001")
      .send(body)
      .expect(201);

    expect(retry.headers["idempotent-replayed"]).toBe("true");
    expect(retry.body.id).toBe(first.body.id);

    const rows = await context.database
      .select()
      .from(accountsTable)
      .where(and(eq(accountsTable.userId, context.userId), eq(accountsTable.code, "1510")));

    expect(rows).toHaveLength(1);
  });

  it("rejects the same key with a different body", async () => {
    await context.api
      .post("/api/accounts")
      .set("idempotency-key", "retry-key-0002")
      .send({ code: "2440", name: "Accounts payable", type: "liability" })
      .expect(201);

    await context.api
      .post("/api/accounts")
      .set("idempotency-key", "retry-key-0002")
      .send({ code: "2441", name: "Other payable", type: "liability" })
      .expect(422);
  });
});
