import { describe, expect, it } from "vitest";
import { buildPeriodChange } from "@/features/reports/utils/buildPeriodChange.ts";

const PERIOD_IN_USE = { from: "2026-11-01", to: "2026-11-15" };

describe("buildPeriodChange", () => {
  it("changes only the picked date while the period stays in order", () => {
    expect(buildPeriodChange({ key: "from", value: "2026-10-01", periodInUse: PERIOD_IN_USE })).toEqual({
      from: "2026-10-01",
    });

    expect(buildPeriodChange({ key: "to", value: "2026-11-01", periodInUse: PERIOD_IN_USE })).toEqual({
      to: "2026-11-01",
    });
  });

  it("moves To along when From is picked after it", () => {
    expect(buildPeriodChange({ key: "from", value: "2026-12-01", periodInUse: PERIOD_IN_USE })).toEqual({
      from: "2026-12-01",
      to: "2026-12-01",
    });
  });

  it("moves From along when To is picked before it", () => {
    expect(buildPeriodChange({ key: "to", value: "2026-10-20", periodInUse: PERIOD_IN_USE })).toEqual({
      from: "2026-10-20",
      to: "2026-10-20",
    });
  });

  it("clears a date without touching the other", () => {
    expect(buildPeriodChange({ key: "from", value: "", periodInUse: PERIOD_IN_USE })).toEqual({ from: "" });
  });
});
