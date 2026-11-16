import { describe, expect, it } from "vitest";
import { calculateBarPercent } from "@/features/dashboard/utils/calculateBarPercent.ts";

describe("calculateBarPercent", () => {
  it("sizes each bar against the largest amount", () => {
    expect(calculateBarPercent("38000.0000", "38000.0000")).toBe(100);
    expect(calculateBarPercent("12000.0000", "38000.0000")).toBe(32);
  });

  it("draws no bar when the largest amount is zero", () => {
    expect(calculateBarPercent("0.0000", "0.0000")).toBe(0);
  });
});
