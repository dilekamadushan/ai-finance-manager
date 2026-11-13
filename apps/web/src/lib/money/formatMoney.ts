import { BASE_CURRENCY } from "@spiich/shared";
import { LOCALE } from "./constants.ts";

export const formatMoney = (amount: string, currency: string = BASE_CURRENCY) =>
  new Intl.NumberFormat(LOCALE, { style: "currency", currency }).format(amount as `${number}`);
