import { queryOptions } from "@tanstack/react-query";
import { ACCOUNTS_STALE_TIME_MS } from "./constants.ts";
import { fetchAccounts } from "./requests/fetchAccounts.ts";

export const accountQueries = {
  all: () => ["accounts"] as const,
  list: () =>
    queryOptions({
      queryKey: [...accountQueries.all(), "list"] as const,
      queryFn: fetchAccounts,
      staleTime: ACCOUNTS_STALE_TIME_MS,
    }),
};
