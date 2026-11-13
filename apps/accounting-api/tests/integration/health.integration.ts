import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../helpers/createTestContext.ts";
import type { TestContext } from "../helpers/types.ts";

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext();
});

afterAll(async () => {
  await context.close();
});

describe("GET /api/health", () => {
  it("reports the database as up and mints a correlation id", async () => {
    const response = await context.api.get("/api/health").expect(200);

    expect(response.body).toEqual({ status: "ok", database: true });
    expect(response.headers["x-correlation-id"]).toMatch(/^[0-9a-f-]{36}$/);
  });
});
