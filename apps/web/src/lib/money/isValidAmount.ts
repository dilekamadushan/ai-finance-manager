import { AMOUNT_PATTERN } from "./constants.ts";
import { normalizeAmount } from "./normalizeAmount.ts";

export const isValidAmount = (value: string) => AMOUNT_PATTERN.test(normalizeAmount(value));
