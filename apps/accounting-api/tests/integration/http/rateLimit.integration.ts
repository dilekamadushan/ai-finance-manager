import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "../../helpers/createTestContext.ts";
import type { TestContext } from "../../helpers/types.ts";

let context: TestContext;

beforeAll(async () => {
  context = await createTestContext({ rateLimit: { windowMs: 60_000, max: 100, writeMax: 2 } });
});

afterAll(async () => {
  await context.close();
});

describe("rate limits", () => {
  it("answers 429 with Retry-After once the write limit is used up, but still allows reads", async () => {
    await context.api.post("/api/accounts").send({ code: "6110", name: "Office supplies", type: "expense" });
    await context.api.post("/api/accounts").send({ code: "6120", name: "Postage", type: "expense" });

    const limited = await context.api
      .post("/api/accounts")
      .send({ code: "6130", name: "Printing", type: "expense" })
      .expect(429);

    expect(limited.headers["retry-after"]).toBeDefined();
    expect(limited.body.title).toBe("Too many requests");
    await context.api.get("/api/accounts").expect(200);
  });
});
