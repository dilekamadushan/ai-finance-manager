import { describe, expect, it } from "vitest";
import { calculateCashChange } from "@/features/dashboard/utils/calculateCashChange.ts";
import { buildDashboardTrends } from "../../../helpers/buildDashboard.ts";

describe("calculateCashChange", () => {
  it("is cash today less cash at the end of the first month, exactly", () => {
    expect(calculateCashChange(buildDashboardTrends().months)).toBe("-35955");
  });

  it("is nothing without months", () => {
    expect(calculateCashChange([])).toBeNull();
  });
});
