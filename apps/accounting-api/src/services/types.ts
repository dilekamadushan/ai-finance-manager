import type { Logger } from "@spiich/logger";
import type {
  AccountLedgerQuery,
  CreateAccountRequest,
  UpdateAccountRequest,
  DashboardTrendsQuery,
  ListEntriesQuery,
  ReportAsOfQuery,
  ReportPeriodQuery,
} from "@spiich/shared";
import type {
  createEntryRequestSchema,
  latestExchangeRateQuerySchema,
  RecurringFrequency,
  recurringTransactionRequestSchema,
} from "@spiich/shared";
import type { z } from "zod";
import type { DbClient, DatabaseExecutor } from "../db/types.ts";
import type { LineInput } from "../mappers/types.ts";
import type { EntryCurrency } from "../validators/types.ts";

export type ListAccountsOptions = { dbClient: DbClient; logger: Logger; userId: string; includeArchived: boolean };

export type CreateAccountOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  request: CreateAccountRequest;
};

export type AccountActionOptions = { dbClient: DbClient; logger: Logger; userId: string; accountId: string };

/** Only the fields being changed. */
export type UpdateAccountOptions = AccountActionOptions & { request: UpdateAccountRequest };

export type CreateEntryInput = z.output<typeof createEntryRequestSchema>;

export type CreateEntryOptions = { dbClient: DbClient; logger: Logger; userId: string; request: CreateEntryInput };

/** `recurringTransactionId` links a draft the recurring schedule created to its recurring transaction. */
export type SaveNewEntryOptions = {
  databaseExecutor: DatabaseExecutor;
  userId: string;
  request: CreateEntryInput;
  post: boolean;
  recurringTransactionId?: string;
};

export type EntryActionOptions = { dbClient: DbClient; logger: Logger; userId: string; entryId: string };

export type ReverseEntryOptions = EntryActionOptions & { date: string | undefined };

export type UpdateDraftOptions = EntryActionOptions & { request: CreateEntryInput };

export type GetEntryOptions = { dbClient: DbClient; logger: Logger; userId: string; entryId: string };

export type ListEntriesOptions = { dbClient: DbClient; logger: Logger; userId: string; query: ListEntriesQuery };

export type ReportAsOfOptions = { dbClient: DbClient; logger: Logger; userId: string; query: ReportAsOfQuery };

export type ReportPeriodOptions = { dbClient: DbClient; logger: Logger; userId: string; query: ReportPeriodQuery };

export type AccountLedgerOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  accountId: string;
  query: AccountLedgerQuery;
};

/** The entry's currency and date: the rate is the stored one in effect on that date. */
export type EntryCurrencyRequest = { userId: string; currencyCode: string | undefined; onDate: string };

/** A draft being posted keeps the rate it was saved with. */
export type SavedEntryCurrencyRequest = { userId: string; currencyCode: string; exchangeRate: string };

export type LineAccountsRequest = { userId: string; lines: LineInput[]; entryCurrency: EntryCurrency };

export type DashboardTrendsOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  query: DashboardTrendsQuery;
};

export type RunSchedule = { frequency: RecurringFrequency; startDate: string; endDate: string | null };

export type RecurringTransactionInput = z.output<typeof recurringTransactionRequestSchema>;

export type ListRecurringOptions = { dbClient: DbClient; logger: Logger; userId: string };

export type SaveRecurringOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  request: RecurringTransactionInput;
};

export type RecurringActionOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  recurringTransactionId: string;
};

export type ReplaceRecurringOptions = RecurringActionOptions & { request: RecurringTransactionInput };

/** `today` is passed in, so a run (and its tests) can say which day it is. */
export type RecurringRunOptions = { dbClient: DbClient; logger: Logger; today: string };

/** A recurring transaction's schedule and id, to look for its next run that has no draft yet. */
export type OpenRunSearch = RunSchedule & { id: string };

export type RecurringContext = { dbClient: DbClient; logger: Logger };

/** No `currencyCode` means the user's base currency. */
export type ListUsersOptions = { dbClient: DbClient; logger: Logger };

export type LatestExchangeRateOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  query: z.output<typeof latestExchangeRateQuerySchema>;
};
