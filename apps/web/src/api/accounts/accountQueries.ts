import { queryOptions } from "@tanstack/react-query";
import { ACCOUNTS_STALE_TIME_MS } from "./constants.ts";
import { fetchAccounts } from "./requests/fetchAccounts.ts";

/** One cached list with archived accounts too: old entries still need their names; pickers filter archived out. */
export const accountQueries = {
  all: () => ["accounts"] as const,
  list: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "list"] as const,
      queryFn: fetchAccounts,
      staleTime: ACCOUNTS_STALE_TIME_MS,
    }),
};
