import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.close();
});

describe("accounts API", () => {
  it("creates an account in the user's base currency and lists it", async () => {
    const created = await context.api
      .post("/api/accounts")
      .send({ code: "1930", name: "Business bank account", type: "asset" })
      .expect(201);

    expect(created.body).toMatchObject({
      code: "1930",
      type: "asset",
      currency: "SEK",
      archived: false,
      parentId: null,
    });

    const listed = await context.api.get("/api/accounts").expect(200);

    expect(listed.body.map((account: { code: string }) => account.code)).toContain("1930");
  });

  it("rejects a duplicate code with 409 and points at the field", async () => {
    await context.api.post("/api/accounts").send({ code: "3001", name: "Sales", type: "revenue" }).expect(201);

    const duplicate = await context.api
      .post("/api/accounts")
      .send({ code: "3001", name: "Sales again", type: "revenue" })
      .expect(409);

    expect(duplicate.body.errors).toEqual([{ field: "code", message: "An account with this code already exists" }]);
  });

  it("rejects an invalid body with one message per field", async () => {
    const invalid = await context.api.post("/api/accounts").send({ code: "19", name: "", type: "cash" }).expect(400);

    expect(invalid.body.errors.map((error: { field: string }) => error.field)).toEqual(["code", "name", "type"]);
  });

  it("requires a parent of the same type", async () => {
    const assets = await context.api.post("/api/accounts").send({ code: "1900", name: "Cash", type: "asset" });
    const mismatch = await context.api
      .post("/api/accounts")
      .send({ code: "5010", name: "Rent", type: "expense", parentId: assets.body.id })
      .expect(422);

    expect(mismatch.body.errors[0].field).toBe("parentId");
  });

  it("echoes the caller's correlation id in the response and in errors", async () => {
    const response = await context.api.get("/api/missing").set("x-correlation-id", "trace-test-0001").expect(404);

    expect(response.headers["x-correlation-id"]).toBe("trace-test-0001");
    expect(response.body.correlationId).toBe("trace-test-0001");
  });
});
