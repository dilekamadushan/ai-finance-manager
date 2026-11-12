export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense";

export type EntryStatus = "draft" | "posted" | "reversed";

export type CurrencyCode = "USD" | "EUR" | "GBP";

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

export type JournalLine = {
  accountId: string;
  debit: Money | null;
  credit: Money | null;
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
  lines: JournalLine[];
  reversesId: string | null;
  reversedById: string | null;
  sourceConversationId: string | null;
  createdAt: string;
};
