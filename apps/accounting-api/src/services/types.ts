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
import type { createEntryRequestSchema } from "@spiich/shared";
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

export type SaveNewEntryOptions = {
  databaseExecutor: DatabaseExecutor;
  userId: string;
  request: CreateEntryInput;
  post: boolean;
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

export type EntryCurrencyRequest = { userId: string; currencyCode?: string; exchangeRate?: string };

export type LineAccountsRequest = { userId: string; lines: LineInput[]; entryCurrency: EntryCurrency };

export type DashboardTrendsOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  query: DashboardTrendsQuery;
};
