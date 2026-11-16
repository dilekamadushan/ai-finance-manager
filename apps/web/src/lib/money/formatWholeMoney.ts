import { BASE_CURRENCY } from "@spiich/shared";
import { LOCALE } from "./constants.ts";

/** Money without öre, for headline figures: "SEK 340,043". */
export const formatWholeMoney = (amount: string, currency: string = BASE_CURRENCY) =>
  new Intl.NumberFormat(LOCALE, { style: "currency", currency, maximumFractionDigits: 0 }).format(
    amount as `${number}`
  );
