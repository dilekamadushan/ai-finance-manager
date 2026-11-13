import type { z } from "zod";
import type { createAccountRequestSchema } from "./schemas/createAccountRequestSchema.ts";
import type { createEntryRequestSchema } from "./schemas/createEntryRequestSchema.ts";
import type { listEntriesQuerySchema } from "./schemas/listEntriesQuerySchema.ts";

export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

export type EntryStatus = "draft" | "posted";

export type CurrencyCode = "SEK" | "USD" | "EUR" | "GBP";

/** Decimal amount as a string (e.g. "2400.00"); never a JS number. */
export type Money = string;

export type Account = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId: string | null;
  currency: CurrencyCode;
  archived: boolean;
};

export type EntrySide = "debit" | "credit";

export type JournalLine = {
  accountId: string;
  side: EntrySide;
  amount: Money;
  memo: string | null;
};

export type JournalEntry = {
  id: string;
  number: string;
  date: string;
  description: string;
  status: EntryStatus;
  currency: CurrencyCode;
  exchangeRate: string;
  total: Money;
  lines: JournalLine[];
  reversesId: string | null;
  reversedById: string | null;
  postedAt: string | null;
  createdAt: string;
};

export type JournalEntryPage = { items: JournalEntry[]; total: number; page: number; pageSize: number };

export type CreateAccountRequest = z.infer<typeof createAccountRequestSchema>;

export type CreateEntryRequest = z.input<typeof createEntryRequestSchema>;

export type ListEntriesQuery = z.output<typeof listEntriesQuerySchema>;

export type EntryStatusFilter = ListEntriesQuery["status"];

export type FieldError = { field: string; message: string };

export type ProblemDetails = {
  title: string;
  status: number;
  detail?: string;
  errors?: FieldError[];
  correlationId?: string;
};
