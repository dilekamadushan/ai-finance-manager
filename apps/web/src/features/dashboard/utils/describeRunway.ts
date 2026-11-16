import type { DashboardHealth } from "@spiich/shared";
import { getAmountSign } from "@/lib/money/getAmountSign.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import type { RunwayDescription } from "../types.ts";

/** Runway only means something while the business loses money; otherwise say how much it earns a month. */
export const describeRunway = (health: DashboardHealth): RunwayDescription => {
  if (health.runwayMonths !== null) {
    return { value: `${health.runwayMonths} months`, note: "at the average monthly loss" };
  }

  if (getAmountSign(health.averageMonthlyNet) === 0) {
    return { value: "Break-even", note: "no profit or loss on average" };
  }

  return { value: "Profitable", note: `about ${formatWholeMoney(health.averageMonthlyNet)} profit a month` };
};
