import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchTransactions } from "./fetchTransactions.ts";
import { transactionKeys } from "./transactionKeys.ts";
import type { TransactionListParams } from "./types.ts";

export const useTransactions = (params: TransactionListParams) =>
  useQuery({
    queryKey: transactionKeys.list(params),
    queryFn: () => fetchTransactions(params),
    placeholderData: keepPreviousData,
  });
