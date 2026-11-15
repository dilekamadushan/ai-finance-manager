import type { CreateEntryRequest, EntryStatusFilter } from "@spiich/shared";

export type EntryListParams = { search: string; status: EntryStatusFilter; page: number; pageSize: number };

/** One user action: a new key per click, reused if that same request is retried. */
export type SaveEntryOptions = { request: CreateEntryRequest; post: boolean; idempotencyKey: string };

export type EntryActionOptions = { entryId: string; idempotencyKey: string };

/** A draft's new content; it keeps its id and number. */
export type UpdateDraftOptions = EntryActionOptions & { request: CreateEntryRequest };
