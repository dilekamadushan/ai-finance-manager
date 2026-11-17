import { queryOptions } from "@tanstack/react-query";
import { fetchRecurringTransactions } from "./requests/fetchRecurringTransactions.ts";

export const recurringTransactionQueries = {
  all: () => ["recurring"] as const,
  list: () =>
    queryOptions({
      queryKey: [...recurringTransactionQueries.all(), "list"] as const,
      queryFn: fetchRecurringTransactions,
    }),
};
