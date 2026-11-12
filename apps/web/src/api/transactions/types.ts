import type { EntryStatus, JournalEntry, Money } from "@spiich/shared";

export type TransactionListParams = {
  search: string;
  status: EntryStatus | "flagged" | "all";
  page: number;
  pageSize: number;
};

export type TransactionListItem = JournalEntry & {
  amount: Money;
  anomalyNote: string | null;
};

export type TransactionPage = {
  items: TransactionListItem[];
  total: number;
  page: number;
  pageSize: number;
};
