import { ENTRY_STATUS_FILTERS, type EntryStatusFilter } from "@spiich/shared";
import type { EntryListParams } from "@/api/entries/types.ts";
import { FIRST_PAGE, PAGE_SIZE } from "../constants.ts";

const isStatusFilter = (value: string | null): value is EntryStatusFilter =>
  ENTRY_STATUS_FILTERS.some((status) => status === value);

/** Reads the list filters from the URL; a hand-edited or stale value falls back to the default. */
export const parseListParams = (searchParams: URLSearchParams): EntryListParams => {
  const status = searchParams.get("status");
  const page = Number(searchParams.get("page"));

  return {
    search: searchParams.get("search") ?? "",
    status: isStatusFilter(status) ? status : "all",
    page: Number.isInteger(page) && page >= FIRST_PAGE ? page : FIRST_PAGE,
    pageSize: PAGE_SIZE,
  };
};
