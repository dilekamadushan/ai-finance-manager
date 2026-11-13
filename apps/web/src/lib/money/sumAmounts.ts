import Big from "big.js";
import { isValidAmount } from "./isValidAmount.ts";
import { normalizeAmount } from "./normalizeAmount.ts";

export const sumAmounts = (amounts: readonly (string | null | undefined)[]) =>
  amounts
    .reduce((total, amount) => (amount && isValidAmount(amount) ? total.plus(normalizeAmount(amount)) : total), Big(0))
    .toFixed(2);
