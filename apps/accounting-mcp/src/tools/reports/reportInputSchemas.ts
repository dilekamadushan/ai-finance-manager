import { ISO_DATE_PATTERN } from "@spiich/shared";
import { z } from "zod";

/** Report dates for tool inputs; the API fills in today (or the start of the year) when one is left out. */
export const buildReportDateInput = (description: string) =>
  z.string().regex(ISO_DATE_PATTERN).optional().describe(description);
