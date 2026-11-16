import { describe, expect, it } from "vitest";
import { describeChange } from "@/features/dashboard/utils/describeChange.ts";

const FIGURE = { amount: "120.0000", previous: "100.0000", change: "20.0000", changePercent: "20.0" };

describe("describeChange", () => {
  it("shows the direction and the percent, good when it moved the way that helps", () => {
    expect(describeChange({ figure: FIGURE, higherIsBetter: true })).toEqual({ text: "▲ 20%", tone: "good" });
    expect(describeChange({ figure: FIGURE, higherIsBetter: false })).toEqual({ text: "▲ 20%", tone: "bad" });
  });

  it("shows the amount when there was nothing before, and no change as neutral", () => {
    const fromNothing = { amount: "500.0000", previous: "0.0000", change: "500.0000", changePercent: null };
    const unchanged = { amount: "100.0000", previous: "100.0000", change: "0.0000", changePercent: "0.0" };

    expect(describeChange({ figure: fromNothing, higherIsBetter: true }).text).toMatch(/^▲ SEK\s500$/);
    expect(describeChange({ figure: unchanged, higherIsBetter: true })).toEqual({ text: "No change", tone: "neutral" });
  });

  it("drops the minus sign and a trailing .0, the arrow already says down", () => {
    const down = { amount: "80.0000", previous: "100.0000", change: "-20.0000", changePercent: "-20.0" };

    expect(describeChange({ figure: down, higherIsBetter: true })).toEqual({ text: "▼ 20%", tone: "bad" });
  });
});
