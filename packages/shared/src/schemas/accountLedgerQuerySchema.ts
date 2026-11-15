import { z } from "zod";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants.ts";
import { reportDateSchema } from "./reportDateSchema.ts";

/** An account's lines in a period, a page at a time; without `from` it starts on the 1st of the `to` month. */
export const accountLedgerQuerySchema = z
  .object({
    from: reportDateSchema,
    to: reportDateSchema,
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().positive().max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  })
  .refine(({ from, to }) => !from || !to || from <= to, {
    error: "The start date must be on or before the end date",
    path: ["from"],
  });
