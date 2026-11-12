import { requestJson } from "../http/requestJson.ts";
import type { TransactionListParams, TransactionPage } from "./types.ts";

export const fetchTransactions = (params: TransactionListParams) => {
  const query = new URLSearchParams({
    search: params.search,
    status: params.status,
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  return requestJson<TransactionPage>(`/api/transactions?${query.toString()}`);
};
