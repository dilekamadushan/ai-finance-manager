import { z } from "zod";
import { CURRENCY_CODE_PATTERN } from "../constants.ts";
import { reportDateSchema } from "./reportDateSchema.ts";

/** The stored rate from a currency into the base currency on a date (today when left out). */
export const latestExchangeRateQuerySchema = z.object({
  currency: z.string().regex(CURRENCY_CODE_PATTERN, { error: "Use a currency code like EUR" }),
  date: reportDateSchema,
});
