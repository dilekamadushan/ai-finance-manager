import type { TransactionListParams } from "@/api/transactions/types.ts";

export const PAGE_SIZE = 10;

export const SEARCH_DEBOUNCE_MS = 300;

export const STATUS_FILTERS: readonly { value: TransactionListParams["status"]; label: string }[] = [
  { value: "all", label: "All" },
  { value: "posted", label: "Posted" },
  { value: "draft", label: "Drafts" },
  { value: "flagged", label: "Flagged" },
];
