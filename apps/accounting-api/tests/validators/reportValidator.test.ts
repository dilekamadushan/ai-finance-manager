import { describe, expect, it } from "vitest";
import { assertValidPeriod } from "../../src/validators/reportValidator.ts";

describe("assertValidPeriod", () => {
  it("accepts a period that ends on or after its start", () => {
    expect(() => assertValidPeriod({ from: "2026-11-01", to: "2026-11-15" })).not.toThrow();
    expect(() => assertValidPeriod({ from: "2026-11-15", to: "2026-11-15" })).not.toThrow();
  });

  it("refuses a period that ends before it starts, on the from field", () => {
    expect(() => assertValidPeriod({ from: "2026-12-01", to: "2026-11-15" })).toThrow(
      expect.objectContaining({ status: 422, fieldErrors: [expect.objectContaining({ field: "from" })] })
    );
  });
});
