import { ISO_DATE_PATTERN } from "@spiich/shared";
import { z } from "zod";

/** A YYYY-MM-DD tool input; the API fills in its default when one is left out. */
export const buildDateInput = (description: string) =>
  z.string().regex(ISO_DATE_PATTERN).optional().describe(description);
