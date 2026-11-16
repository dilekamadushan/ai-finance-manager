import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { DEMO_LIST_DELAY_MS } from "./constants.ts";
import { fetchEntries } from "./requests/fetchEntries.ts";
import { fetchEntry } from "./requests/fetchEntry.ts";
import type { EntryListParams } from "./types.ts";

/** Keys and fetchers for entry reads, defined together; components call useQuery(entryQueries.list(params)). */
export const entryQueries = {
  all: () => ["entries"] as const,
  list: (params: EntryListParams) =>
    queryOptions({
      queryKey: [...entryQueries.all(), "list", params] as const,
      // Demo only: wait before fetching so the skeleton shows (see DEMO_LIST_DELAY_MS).
      queryFn: async () => {
        await new Promise((resolve) => setTimeout(resolve, DEMO_LIST_DELAY_MS));

        return fetchEntries(params);
      },
      placeholderData: keepPreviousData,
    }),
  recent: (count: number) =>
    queryOptions({
      queryKey: [...entryQueries.all(), "recent", count] as const,
      queryFn: () => fetchEntries({ search: "", status: "all", page: 1, pageSize: count }),
    }),
  detail: (entryId: string) =>
    queryOptions({
      queryKey: [...entryQueries.all(), "detail", entryId] as const,
      queryFn: () => fetchEntry(entryId),
    }),
};
