import { z } from "zod";
import { DEFAULT_TREND_MONTHS, MAX_TREND_MONTHS } from "../constants.ts";
import { reportDateSchema } from "./reportDateSchema.ts";

/** The trends: `months` whole months up to the month of `asOf` (today when left out), that month so far included. */
export const dashboardTrendsQuerySchema = z.object({
  asOf: reportDateSchema,
  months: z.coerce.number().int().min(1).max(MAX_TREND_MONTHS).default(DEFAULT_TREND_MONTHS),
});
