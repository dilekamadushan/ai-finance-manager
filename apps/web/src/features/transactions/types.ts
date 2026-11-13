import type { Account, JournalEntry } from "@spiich/shared";
import type { EntryListParams } from "@/api/entries/types.ts";

export type FilterKey = "search" | "status" | "page" | "selected";

export type AccountsById = Map<string, Account>;

export type PaginationProps = { page: number; pageSize: number; total: number; onPageChange: (page: number) => void };

export type TransactionDetailPanelProps = {
  entryId: string;
  accountsById: AccountsById;
  onSelect: (entryId: string) => void;
  onClose: () => void;
};

export type TransactionDetailProps = {
  entry: JournalEntry;
  accountsById: AccountsById;
  onSelect: (entryId: string) => void;
  onClose: () => void;
};

export type EntryActionsProps = { entry: JournalEntry; onSelect: (entryId: string) => void };

export type TransactionFiltersProps = {
  params: EntryListParams;
  onChange: (key: "search" | "status", value: string) => void;
};

export type TransactionsTableProps = {
  items: JournalEntry[];
  accountsById: AccountsById;
  selectedId: string | null;
  onSelect: (entryId: string) => void;
};

export type TransactionsEmptyStateProps = { hasFilters: boolean; onClearFilters: () => void };
