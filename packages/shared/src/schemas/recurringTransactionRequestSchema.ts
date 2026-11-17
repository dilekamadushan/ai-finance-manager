import { z } from "zod";
import { ISO_DATE_PATTERN, RECURRING_FREQUENCIES } from "../constants.ts";
import { createEntryRequestSchema } from "./createEntryRequestSchema.ts";

const dateSchema = z.string().regex(ISO_DATE_PATTERN, { error: "Use a date like 2026-12-01" });

/** An entry without a date or rate (each draft takes the rate on its date), plus when it repeats. */
export const recurringTransactionRequestSchema = createEntryRequestSchema
  .omit({ date: true, exchangeRate: true })
  .extend({
    frequency: z.enum(RECURRING_FREQUENCIES),
    startDate: dateSchema,
    endDate: dateSchema.nullable().optional(),
  });
