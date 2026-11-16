import { LOCALE } from "./constants.ts";

/** Short amounts for chart axes: "340K". */
export const formatCompactMoney = (amount: number) =>
  new Intl.NumberFormat(LOCALE, { notation: "compact", maximumFractionDigits: 1 }).format(amount);
