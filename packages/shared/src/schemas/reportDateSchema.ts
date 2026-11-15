import { z } from "zod";
import { ISO_DATE_PATTERN } from "../constants.ts";

/** A report date like 2026-11-15; reports leave it out to mean today (or the 1st of that month for `from`). */
export const reportDateSchema = z.string().regex(ISO_DATE_PATTERN, { error: "Use a date like 2026-11-15" }).optional();
