import { z } from "zod";
import { DEFAULT_PAGE_SIZE, ENTRY_STATUS_FILTERS, MAX_PAGE_SIZE } from "../constants.ts";
import { reportDateSchema } from "./reportDateSchema.ts";

/** Entries a page at a time; `from` and `to` (both included) narrow them to entry dates in a period. */
export const listEntriesQuerySchema = z
  .object({
    status: z.enum(ENTRY_STATUS_FILTERS).default("all"),
    search: z.string().trim().default(""),
    from: reportDateSchema,
    to: reportDateSchema,
    page: z.coerce.number().int().positive().default(1),
    pageSize: z.coerce.number().int().positive().max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  })
  .refine(({ from, to }) => !from || !to || from <= to, {
    error: "The start date must be on or before the end date",
    path: ["from"],
  });
