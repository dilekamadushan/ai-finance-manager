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
  UserList,
} from "@spiich/shared";

/** A service's own credential: the accounting API key, and the user it acts for (none for internal calls like listUsers). */
export type AccountingApiCredentials = { apiKey: string; userId?: string };

/**
 * Calls act as a user: with `accountingApiCredentials` (agent-service, accounting-mcp for it), or with `authorization`, an
 * outside caller's own header forwarded as it is (an MCP client like Claude Desktop).
 */
export type AccountingApiClientOptions = {
  baseUrl: string;
  timeoutMs: number;
  logger: Logger;
  authorization?: string;
  accountingApiCredentials?: AccountingApiCredentials;
};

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
  listUsers: () => Promise<UserList>;
  checkHealth: () => Promise<boolean>;
};

export type AccountingApiErrorOptions = {
  status: number;
  message: string;
  fieldErrors?: FieldError[];
  correlationId?: string | null;
  cause?: unknown;
};
