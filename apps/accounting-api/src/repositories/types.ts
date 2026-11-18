import type { AccountType, EntrySide, RecurringFrequency, CurrencyCode } from "@spiich/shared";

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

/** `accountId` narrows the list to one account, e.g. to answer a write with the account as saved. */
export type SelectAccountsFilter = { userId: string; includeArchived: boolean; accountId?: string };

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
  recurringTransactionId?: string | null;
};

export type NewLine = { lineNo: number; accountId: string; side: EntrySideValue; amount: string; memo: string | null };

export type NewLines = { entryId: string; lines: NewLine[] };

export type EntryRef = { userId: string; entryId: string };

/** A draft's new date, description and currency; its lines are replaced separately. */
export type EntryHeaderUpdate = Omit<NewEntry, "userId" | "reversesId" | "recurringTransactionId"> & {
  entryId: string;
};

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
  recurringTransactionId: string | null;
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
  from: string | null;
  to: string | null;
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

/** Posted lines up to `to` (and from `from`, when set). */
/** `to: null` takes every posted entry; `accountId` narrows the totals to one account. */
export type AccountTotalsFilter = { userId: string; from: string | null; to: string | null; accountId?: string };

/** One account's posted debits and credits in the base currency, unrounded. */
export type AccountTotalsRow = {
  accountId: string;
  code: string;
  name: string;
  type: AccountType;
  currency: CurrencyCode;
  debits: string;
  credits: string;
  ownDebits: string;
  ownCredits: string;
};

/** One account's posted debits and credits in one month (`month` like "2026-11"). */
export type MonthlyAccountTotalsRow = AccountTotalsRow & { month: string };

export type AccountSummary = {
  accountId: string;
  code: string;
  name: string;
  type: AccountType;
  currency: CurrencyCode;
};

export type LedgerRange = { userId: string; accountId: string; normalSide: EntrySide; from: string | null; to: string };

export type LedgerPageFilter = LedgerRange & { limit: number; offset: number };

/** One posted line on the account; `balance` is the account's balance after it, on its normal side. */
export type LedgerLineRow = {
  entryId: string;
  number: string;
  entryDate: string;
  description: string;
  side: EntrySide;
  amount: string;
  balance: string;
  ownAmount: string;
  ownBalance: string;
};

/** Balances before and at the end of the period, and the period's debits, credits and number of lines. */
export type LedgerSummaryRow = {
  openingBalance: string;
  closingBalance: string;
  ownOpeningBalance: string;
  ownClosingBalance: string;
  periodDebits: string;
  periodCredits: string;
  lineCount: number;
};

/** An account as stored, for a write that may change it. */
export type AccountRecord = {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  parentId: string | null;
  currencyId: string;
  archivedAt: Date | null;
};

export type AccountTreeNode = { id: string; parentId: string | null; archivedAt: Date | null };

/** The columns a change may set; a missing field is left as it is. */
export type AccountChanges = Partial<Pick<AccountRecord, "code" | "name" | "type" | "parentId">>;

export type AccountArchiveChange = { accountId: string; archivedAt: Date | null };

export type RecurringTransactionRow = {
  id: string;
  userId: string;
  description: string;
  currency: string;
  currencyId: string;
  frequency: RecurringFrequency;
  startDate: string;
  endDate: string | null;
  nextRunDate: string | null;
  pausedAt: Date | null;
};

export type RecurringTransactionLineRow = {
  recurringTransactionId: string;
  lineNo: number;
  accountId: string;
  side: EntrySideValue;
  amount: string;
  memo: string | null;
};

export type RecurringTransactionRef = { userId: string; recurringTransactionId: string };

export type NewRecurringTransaction = {
  userId: string;
  description: string;
  currencyId: string;
  frequency: RecurringFrequency;
  startDate: string;
  endDate: string | null;
  nextRunDate: string | null;
};

/** A recurring transaction's new content; its lines are replaced separately. */
export type RecurringTransactionUpdate = Omit<NewRecurringTransaction, "userId"> & { recurringTransactionId: string };

export type RecurringTransactionLines = { recurringTransactionId: string; lines: NewLine[] };

export type RecurringTransactionSchedule = {
  recurringTransactionId: string;
  nextRunDate: string | null;
  pausedAt: Date | null;
};

/** The rate from one currency to another in effect on a date: the latest one dated on or before it. */
export type ExchangeRateLookup = { fromCurrencyId: string; toCurrencyId: string; onDate: string };

/** A stored rate and the day it took effect. */
export type StoredRate = { rate: string; effectiveDate: string };
