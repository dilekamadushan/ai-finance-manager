import { DomainError } from "@spiich/errors";
import { describe, expect, it } from "vitest";
import { assertBalanced } from "../../src/validators/entryValidator.ts";

describe("assertBalanced", () => {
  it("accepts lines whose debits equal their credits, also across several lines", () => {
    expect(() =>
      assertBalanced([
        { side: "debit", amount: "12000.50" },
        { side: "credit", amount: "12000" },
        { side: "credit", amount: "0.5" },
      ])
    ).not.toThrow();
  });

  it("adds decimals exactly, without floating point errors", () => {
    expect(() =>
      assertBalanced([
        { side: "debit", amount: "0.1" },
        { side: "debit", amount: "0.2" },
        { side: "credit", amount: "0.3" },
      ])
    ).not.toThrow();
  });

  it("throws a 422 naming both totals when they differ", () => {
    const unbalanced = [
      { side: "debit" as const, amount: "1200" },
      { side: "credit" as const, amount: "120" },
    ];

    expect(() => assertBalanced(unbalanced)).toThrow(DomainError);

    expect(() => assertBalanced(unbalanced)).toThrow(
      "Debits 1200.0000 and credits 120.0000 must be equal before posting"
    );
  });
});
