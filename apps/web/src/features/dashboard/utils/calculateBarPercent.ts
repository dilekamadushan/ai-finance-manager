import Big from "big.js";
import { FULL_BAR_PERCENT } from "../constants.ts";

/** The bar width for an amount, as a share of the largest one. */
export const calculateBarPercent = (amount: string, largestAmount: string) => {
  if (Big(largestAmount).lte(0)) return 0;

  return Number(Big(amount).div(largestAmount).times(FULL_BAR_PERCENT).toFixed(0));
};
