import { describe, expect, it } from "vitest";
import { buildExpenseChartData } from "@/features/dashboard/utils/buildExpenseChartData.ts";
import { buildDashboardTrends } from "../../../helpers/buildDashboard.ts";

describe("buildExpenseChartData", () => {
  it("makes one stacked series per expense account, and one row per month marked month-to-date at the end", () => {
    const { rows, series } = buildExpenseChartData(buildDashboardTrends().months);

    expect(series.map(({ key, name, stackId }) => [key, name, stackId])).toEqual([
      ["acc-5420", "Software subscriptions", "expenses"],
      ["acc-7010", "Salaries", "expenses"],
    ]);

    expect(rows).toEqual([
      { label: "Oct", "acc-5420": 1850 },
      { label: "Nov*", "acc-7010": 38000, "acc-5420": 18500 },
    ]);
  });
});
