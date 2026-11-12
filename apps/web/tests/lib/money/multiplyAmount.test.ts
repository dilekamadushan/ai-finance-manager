import { describe, expect, it } from "vitest";
import { multiplyAmount } from "@/lib/money/multiplyAmount.ts";

describe("multiplyAmount", () => {
  it("converts with an exchange rate, rounded to cents", () => {
    expect(multiplyAmount("8400.00", "1.08")).toBe("9072.00");
    expect(multiplyAmount("10.00", "1.0855")).toBe("10.86");
  });

  it("returns zero for an invalid amount or rate", () => {
    expect(multiplyAmount("abc", "1.08")).toBe("0.00");
    expect(multiplyAmount("10.00", "")).toBe("0.00");
  });
});
