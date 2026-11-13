import type { Logger } from "@spiich/logger";
import type { Account, CreateEntryRequest, FieldError, JournalEntry, JournalEntryPage } from "@spiich/shared";

/** `authorization` is the caller's header, forwarded so every call acts as that user. */
export type AccountingApiClientOptions = { baseUrl: string; timeoutMs: number; logger: Logger; authorization?: string };

export type ApiRequest = { path: string; method?: string; body?: unknown; idempotencyKey?: string };

export type ApiCall = { options: AccountingApiClientOptions; request: ApiRequest };

export type EntrySearch = { search?: string; status?: string; page?: number; pageSize?: number };

export type AccountingApiClient = {
  listAccounts: () => Promise<Account[]>;
  searchEntries: (search: EntrySearch) => Promise<JournalEntryPage>;
  getEntry: (entryId: string) => Promise<JournalEntry>;
  createDraftEntry: (request: CreateEntryRequest, idempotencyKey: string) => Promise<JournalEntry>;
  checkHealth: () => Promise<boolean>;
};

export type AccountingApiErrorOptions = {
  status: number;
  message: string;
  fieldErrors?: FieldError[];
  correlationId?: string | null;
  cause?: unknown;
};
