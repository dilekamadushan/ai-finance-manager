import Big from "big.js";
import { isValidAmount } from "./isValidAmount.ts";
import { normalizeAmount } from "./normalizeAmount.ts";

/** Adds decimal strings exactly; blank or invalid values count as zero. */
export const sumAmounts = (amounts: readonly (string | null | undefined)[]) =>
  amounts
    .reduce((total, amount) => (amount && isValidAmount(amount) ? total.plus(normalizeAmount(amount)) : total), Big(0))
    .toFixed(2);
