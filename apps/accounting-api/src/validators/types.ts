import type { AccountType, UpdateAccountRequest } from "@spiich/shared";
import type { LineInput } from "../mappers/types.ts";
import type {
  AccountRecord,
  AccountTotalsRow,
  AccountTreeNode,
  CurrencyRef,
  LineAccount,
} from "../repositories/types.ts";

/** The currency and entry date a stored rate was looked up for, named in the error when there is none. */
export type RateSearch = { currencyCode: string; onDate: string };

export type ParentCheck = { type: AccountType };

/** A report period once the defaults are filled in. */
export type ReportPeriod = { from: string; to: string };

/** `currency` is null when the requested code doesn't exist; `base` is the user's base currency. */
export type EntryCurrencyCheck = { base: CurrencyRef | null; currency: CurrencyRef | null; exchangeRate?: string };

export type EntryCurrency = { currency: CurrencyRef; base: CurrencyRef; exchangeRate: string };

/** The lines and the accounts the service read for them (missing ids are simply absent). */
export type LineAccountCheck = { lines: LineInput[]; accounts: LineAccount[]; entryCurrency: EntryCurrency };

/** What a change asks for, and what the service read: whether entries use the account. */
export type AccountChangeCheck = { account: AccountRecord; changes: UpdateAccountRequest; hasEntries: boolean };

/** A parent the account would move under, checked against the whole tree. */
export type ParentPlacement = { accountId: string; parentId: string; tree: AccountTreeNode[] };

/** `totals` is null when the account has no posted lines. */
export type ArchiveCheck = { account: AccountRecord; tree: AccountTreeNode[]; totals: AccountTotalsRow | null };

export type RestoreCheck = { account: AccountRecord; tree: AccountTreeNode[] };

export type RecurringScheduleCheck = { startDate: string; endDate?: string | null };
