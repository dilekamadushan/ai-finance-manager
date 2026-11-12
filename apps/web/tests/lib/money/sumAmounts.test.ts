import { describe, expect, it } from "vitest";
import { sumAmounts } from "@/lib/money/sumAmounts.ts";

describe("sumAmounts", () => {
  it("adds decimals exactly, without floating-point drift", () => {
    expect(sumAmounts(["0.10", "0.20"])).toBe("0.30");
  });

  it("accepts thousands separators", () => {
    expect(sumAmounts(["2,400.00", "100"])).toBe("2500.00");
  });

  it("counts blank and invalid values as zero", () => {
    expect(sumAmounts(["", null, undefined, "abc", "5"])).toBe("5.00");
  });
});
