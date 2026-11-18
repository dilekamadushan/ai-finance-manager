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

describe("GET /api/exchange-rates/latest", () => {
  it("gives the stored rate into the base currency in effect on the date", async () => {
    const { body } = await context.api.get("/api/exchange-rates/latest?currency=EUR&date=2026-02-10").expect(200);

    expect(body).toEqual({ currency: "EUR", baseCurrency: "SEK", rate: "11.50000000", effectiveDate: "2020-01-01" });
  });

  it("gives 1 for the base currency itself", async () => {
    const { body } = await context.api.get("/api/exchange-rates/latest?currency=SEK&date=2026-02-10").expect(200);

    expect(body).toMatchObject({ currency: "SEK", baseCurrency: "SEK", rate: "1" });
  });

  it("refuses a date before any stored rate, and a currency that doesn't exist, on the currency field", async () => {
    const beforeAnyRate = await context.api.get("/api/exchange-rates/latest?currency=EUR&date=2019-06-01").expect(422);

    expect(beforeAnyRate.body.errors).toEqual([{ field: "currency", message: "No stored rate for EUR on this date" }]);

    const unknown = await context.api.get("/api/exchange-rates/latest?currency=XYZ").expect(422);

    expect(unknown.body.errors[0].field).toBe("currency");
  });

  it("answers 400 for a malformed currency or date", async () => {
    await context.api.get("/api/exchange-rates/latest?currency=euro").expect(400);
    await context.api.get("/api/exchange-rates/latest?currency=EUR&date=10-02-2026").expect(400);
  });
});
