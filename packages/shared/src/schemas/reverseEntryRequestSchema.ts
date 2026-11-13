import { z } from "zod";
import { ISO_DATE_PATTERN } from "../constants.ts";

export const reverseEntryRequestSchema = z.object({
  date: z.string().regex(ISO_DATE_PATTERN, { error: "Use a date like 2026-11-12" }).optional(),
});
