import { BASE_CURRENCY } from "@spiich/shared";
import { LOCALE } from "./constants.ts";

/** A whole-unit change with its sign: "+SEK 15,000", "−SEK 35,955", "SEK 0". */
export const formatSignedMoney = (amount: string, currency: string = BASE_CURRENCY) =>
  new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  }).format(amount as `${number}`);
