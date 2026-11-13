import type { AccountType } from "@spiich/shared";

export type CurrencyRef = { id: string; code: string };

export type AccountRow = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId: string | null;
  currency: string;
  archivedAt: Date | null;
};

export type AccountLookup = { id: string; type: AccountType; archivedAt: Date | null };

export type LineAccount = { id: string; code: string; archivedAt: Date | null; currencyId: string };

export type SelectAccountsFilter = { userId: string; includeArchived: boolean };

export type FindAccountFilter = { userId: string; accountId: string };

export type FindAccountsFilter = { userId: string; accountIds: string[] };

export type NewAccount = {
  userId: string;
  code: string;
  name: string;
  type: AccountType;
  parentId: string | null;
  currencyId: string;
};

export type EntryStatusValue = "draft" | "posted";

export type EntrySideValue = "debit" | "credit";

export type NewEntry = {
  userId: string;
  entryDate: string;
  description: string;
  currencyId: string;
  exchangeRate: string;
  reversesId: string | null;
};

export type NewLine = { lineNo: number; accountId: string; side: EntrySideValue; amount: string; memo: string | null };

export type NewLines = { entryId: string; lines: NewLine[] };

export type EntryRef = { userId: string; entryId: string };

export type EntryHeader = {
  id: string;
  number: number;
  entryDate: string;
  description: string;
  status: EntryStatusValue;
  currency: string;
  exchangeRate: string;
  reversesId: string | null;
  reversedById: string | null;
  postedAt: Date | null;
  createdAt: Date;
};

export type EntryLineRow = {
  entryId: string;
  lineNo: number;
  accountId: string;
  side: EntrySideValue;
  amount: string;
  memo: string | null;
};

export type EntryListFilter = {
  userId: string;
  status: "all" | "draft" | "posted";
  search: string;
  limit: number;
  offset: number;
};

export type EntryListRow = EntryHeader & { total: string };

export type IdempotencyKeyRef = { userId: string; key: string };

export type IdempotencyClaim = IdempotencyKeyRef & { requestHash: string };

export type SavedIdempotentResponse = IdempotencyKeyRef & { responseStatus: number; responseBody: unknown };

export type IdempotencyRecord = {
  requestHash: string;
  status: "in_progress" | "completed";
  responseStatus: number | null;
  responseBody: unknown;
};
