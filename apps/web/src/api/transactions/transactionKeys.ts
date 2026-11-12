import type { TransactionListParams } from "./types.ts";

export const transactionKeys = {
  all: ["transactions"] as const,
  list: (params: TransactionListParams) => ["transactions", "list", params] as const,
};
