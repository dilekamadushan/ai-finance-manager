import Big from "big.js";
import { isValidAmount } from "./isValidAmount.ts";
import { normalizeAmount } from "./normalizeAmount.ts";

export const multiplyAmount = (amount: string, rate: string) =>
  isValidAmount(amount) && /^\d+(\.\d+)?$/.test(rate) ? Big(normalizeAmount(amount)).times(rate).toFixed(2) : "0.00";
