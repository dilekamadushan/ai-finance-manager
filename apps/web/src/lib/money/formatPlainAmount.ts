import Big from "big.js";

/** "200.0000" → "200", "11.47000000" → "11.47"*/
export const formatPlainAmount = (value: string) => Big(value).toString();
