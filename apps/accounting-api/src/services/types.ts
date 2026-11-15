import type { Logger } from "@spiich/logger";
import type {
  AccountLedgerQuery,
  CreateAccountRequest,
  ListEntriesQuery,
  ReportAsOfQuery,
  ReportPeriodQuery,
} from "@spiich/shared";
import type { createEntryRequestSchema } from "@spiich/shared";
import type { z } from "zod";
import type { Database, DatabaseExecutor } from "../db/types.ts";
import type { LineInput } from "../mappers/types.ts";
import type { EntryCurrency } from "../validators/types.ts";

export type ListAccountsOptions = { database: Database; logger: Logger; userId: string; includeArchived: boolean };

export type CreateAccountOptions = {
  database: Database;
  logger: Logger;
  userId: string;
  request: CreateAccountRequest;
};

export type CreateEntryInput = z.output<typeof createEntryRequestSchema>;

export type CreateEntryOptions = { database: Database; logger: Logger; userId: string; request: CreateEntryInput };

export type SaveNewEntryOptions = {
  databaseExecutor: DatabaseExecutor;
  userId: string;
  request: CreateEntryInput;
  post: boolean;
};

export type EntryActionOptions = { database: Database; logger: Logger; userId: string; entryId: string };

export type ReverseEntryOptions = EntryActionOptions & { date: string | undefined };

export type UpdateDraftOptions = EntryActionOptions & { request: CreateEntryInput };

export type GetEntryOptions = { database: Database; logger: Logger; userId: string; entryId: string };

export type ListEntriesOptions = { database: Database; logger: Logger; userId: string; query: ListEntriesQuery };

export type ReportAsOfOptions = { database: Database; logger: Logger; userId: string; query: ReportAsOfQuery };

export type ReportPeriodOptions = { database: Database; logger: Logger; userId: string; query: ReportPeriodQuery };

export type AccountLedgerOptions = {
  database: Database;
  logger: Logger;
  userId: string;
  accountId: string;
  query: AccountLedgerQuery;
};

export type EntryCurrencyRequest = { userId: string; currencyCode?: string; exchangeRate?: string };

export type LineAccountsRequest = { userId: string; lines: LineInput[]; entryCurrency: EntryCurrency };
