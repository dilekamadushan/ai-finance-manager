import Big from "big.js";

export const getAbsoluteAmount = (amount: string) => Big(amount).abs().toFixed();
