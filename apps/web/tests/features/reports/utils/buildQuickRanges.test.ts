import { describe, expect, it } from "vitest";
import { buildQuickRanges } from "@/features/reports/utils/buildQuickRanges.ts";

describe("buildQuickRanges", () => {
  it("builds this month, last month, this quarter and the year so far", () => {
    expect(buildQuickRanges(new Date(2026, 10, 15))).toEqual([
      { label: "This month", from: "2026-11-01", to: "2026-11-15" },
      { label: "Last month", from: "2026-10-01", to: "2026-10-31" },
      { label: "This quarter", from: "2026-10-01", to: "2026-11-15" },
      { label: "Year to date", from: "2026-01-01", to: "2026-11-15" },
    ]);
  });
});
