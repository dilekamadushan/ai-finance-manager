import { z } from "zod";
import { DEFAULT_PAGE_SIZE, ENTRY_STATUS_FILTERS, MAX_PAGE_SIZE } from "../constants.ts";

export const listEntriesQuerySchema = z.object({
  status: z.enum(ENTRY_STATUS_FILTERS).default("all"),
  search: z.string().trim().default(""),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});
