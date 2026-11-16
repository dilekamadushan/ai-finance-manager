import type { DashboardMonth } from "@spiich/shared";
import Big from "big.js";

/** How much cash moved from the first month's close to today. */
export const calculateCashChange = (months: DashboardMonth[]) => {
  const firstMonth = months[0];
  const lastMonth = months.at(-1);

  if (!firstMonth || !lastMonth) return null;

  return Big(lastMonth.cashAtEnd).minus(firstMonth.cashAtEnd).toFixed();
};
