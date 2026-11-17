import type { Logger } from "@spiich/logger";
import type {
  Account,
  AccountLedger,
  BalanceSheet,
  CreateEntryRequest,
  FieldError,
  IncomeStatement,
  JournalEntry,
  JournalEntryPage,
  ReportAsOfQuery,
  ReportPeriodQuery,
  TrialBalance,
  RecurringTransaction,
} from "@spiich/shared";

/** `authorization` is the caller's header, forwarded so every call acts as that user. */
export type AccountingApiClientOptions = { baseUrl: string; timeoutMs: number; logger: Logger; authorization?: string };

export type ApiRequest = { path: string; method?: string; body?: unknown; idempotencyKey?: string };

export type ApiCall = { options: AccountingApiClientOptions; request: ApiRequest };

export type EntrySearch = {
  search?: string;
  status?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
};

export type LedgerSearch = { from?: string; to?: string; page?: number; pageSize?: number };

/** Query values sent as a query string; missing and empty ones are left out. */
export type QueryValues = Record<string, string | number | undefined>;

export type AccountingApiClient = {
  listAccounts: () => Promise<Account[]>;
  searchEntries: (search: EntrySearch) => Promise<JournalEntryPage>;
  getEntry: (entryId: string) => Promise<JournalEntry>;
  createDraftEntry: (request: CreateEntryRequest, idempotencyKey: string) => Promise<JournalEntry>;
  getTrialBalance: (query: ReportAsOfQuery) => Promise<TrialBalance>;
  getIncomeStatement: (query: ReportPeriodQuery) => Promise<IncomeStatement>;
  getBalanceSheet: (query: ReportAsOfQuery) => Promise<BalanceSheet>;
  getAccountLedger: (accountId: string, search: LedgerSearch) => Promise<AccountLedger>;
  listRecurringTransactions: () => Promise<RecurringTransaction[]>;
  checkHealth: () => Promise<boolean>;
};

export type AccountingApiErrorOptions = {
  status: number;
  message: string;
  fieldErrors?: FieldError[];
  correlationId?: string | null;
  cause?: unknown;
};
