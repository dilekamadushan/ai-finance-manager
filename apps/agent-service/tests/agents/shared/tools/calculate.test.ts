import { describe, expect, it } from "vitest";
import { calculate } from "../../../../src/agents/shared/tools/calculate.ts";

describe("calculate", () => {
  it("adds, subtracts, multiplies and averages exactly, with the ledger's 4 decimals", () => {
    expect(calculate({ operation: "add", values: ["0.1", "0.2"] })).toBe("0.3000");
    expect(calculate({ operation: "subtract", values: ["247017", "105365", "0.5"] })).toBe("141651.5000");
    expect(calculate({ operation: "multiply", values: ["2400", "1.25"] })).toBe("3000.0000");
    expect(calculate({ operation: "average", values: ["12000", "12000", "13500"] })).toBe("12500.0000");
  });

  it("divides an amount, and refuses to divide by zero", () => {
    expect(calculate({ operation: "divide", values: ["1000", "3"] })).toBe("333.3333");
    expect(() => calculate({ operation: "divide", values: ["1000", "0"] })).toThrow("Can't divide by zero");
  });

  it("gives the % change from the first value to the second, also from a negative start", () => {
    expect(calculate({ operation: "percentChange", values: ["247017", "105365"] })).toBe("-57.35");
    expect(calculate({ operation: "percentChange", values: ["-200", "-100"] })).toBe("50.00");
    expect(() => calculate({ operation: "percentChange", values: ["0", "100"] })).toThrow(/from zero/);
  });

  it("takes exactly two values where the order matters", () => {
    expect(() => calculate({ operation: "divide", values: ["1", "2", "3"] })).toThrow(
      "divide takes exactly two values"
    );

    expect(() => calculate({ operation: "percentChange", values: ["1", "2", "3"] })).toThrow(/exactly two values/);
  });
});
