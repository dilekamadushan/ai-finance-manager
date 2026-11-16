import { describe, expect, it } from "vitest";
import { describeRunway } from "@/features/dashboard/utils/describeRunway.ts";

const HEALTH = {
  averageMonthlyNet: "2000.0000",
  profitMarginPercent: "20.0",
  runwayMonths: null,
  owedToYou: "0.0000",
  youOwe: "0.0000",
  draftCount: 0,
};

describe("describeRunway", () => {
  it("gives months of runway only while losing money", () => {
    expect(describeRunway({ ...HEALTH, averageMonthlyNet: "-2000.0000", runwayMonths: "30.5" })).toEqual({
      value: "30.5 months",
      note: "at the average monthly loss",
    });
  });

  it("says profitable or break-even otherwise", () => {
    expect(describeRunway(HEALTH)).toMatchObject({ value: "Profitable", note: expect.stringMatching(/SEK\s2,000/) });
    expect(describeRunway({ ...HEALTH, averageMonthlyNet: "0.0000" }).value).toBe("Break-even");
  });
});
