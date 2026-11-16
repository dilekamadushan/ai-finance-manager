import Big from "big.js";

/** -1, 0 or 1: whether an amount string is below, at or above zero. */
export const getAmountSign = (amount: string) => Big(amount).cmp(0);
