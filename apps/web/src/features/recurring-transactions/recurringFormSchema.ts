import { RECURRING_FREQUENCIES } from "@spiich/shared";
import { z } from "zod";
import { entryFormSchema } from "@/features/entries/index.ts";

/** The entry form (its date is the start date) plus how often it repeats and an optional end date. */
export const recurringFormSchema = entryFormSchema.and(
  z.object({ frequency: z.enum(RECURRING_FREQUENCIES), endDate: z.string() })
);
