import { LOCALE } from "./constants.ts";

/** Formats a decimal string for display; never used for arithmetic. */
export const formatMoney = (amount: string, currency = "USD") =>
  new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(amount as `${number}`);
