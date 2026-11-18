import { describe, expect, it } from "vitest";
import { describeExpenseChange } from "@/features/dashboard/utils/describeExpenseChange.ts";

const RENT = { accountId: "acc-5010", code: "5010", name: "Rent", type: "expense" as const, currency: "SEK" as const };

describe("describeExpenseChange", () => {
  it("calls a cost with nothing last month new, and an unchanged one the same", () => {
    expect(
      describeExpenseChange({
        ...RENT,
        amount: "100.0000",
        previous: "0.0000",
        change: "100.0000",
        changePercent: null,
      })
    ).toEqual({ text: "new", tone: "neutral" });

    expect(
      describeExpenseChange({
        ...RENT,
        amount: "100.0000",
        previous: "100.0000",
        change: "0.0000",
        changePercent: "0.0",
      })
    ).toEqual({ text: "same", tone: "neutral" });
  });

  it("treats spending more as the bad news", () => {
    const up = describeExpenseChange({
      ...RENT,
      amount: "150.0000",
      previous: "100.0000",
      change: "50.0000",
      changePercent: "50.0",
    });
    const down = describeExpenseChange({
      ...RENT,
      amount: "50.0000",
      previous: "100.0000",
      change: "-50.0000",
      changePercent: "-50.0",
    });

    expect(up).toMatchObject({ tone: "bad", text: expect.stringMatching(/^▲ SEK\s50$/) });
    expect(down).toMatchObject({ tone: "good", text: expect.stringMatching(/^▼ SEK\s50$/) });
  });
});
