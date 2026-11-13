import { runInTransaction } from "../db/runInTransaction.ts";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { createNotFoundError } from "@spiich/errors";
import type { JournalEntryPage } from "@spiich/shared";
import type { DatabaseExecutor } from "../db/types.ts";
import {
  findEntryHeader,
  insertEntry,
  insertLines,
  markEntryPosted,
  selectEntries,
  selectEntryLines,
} from "../repositories/entriesRepository.ts";
import type { EntryRef } from "../repositories/types.ts";
import {
  buildEntryListFilter,
  buildEntryResponse,
  buildEntryResponses,
  buildNewLines,
} from "../mappers/entryMapper.ts";
import { assertBalanced, assertLineAccounts, resolveEntryCurrency } from "../validators/entryValidator.ts";
import type { CreateEntryOptions, GetEntryOptions, ListEntriesOptions, SaveNewEntryOptions } from "./types.ts";

export const loadEntry = async (databaseExecutor: DatabaseExecutor, ref: EntryRef) => {
  const header = await findEntryHeader(databaseExecutor, ref);

  if (!header) throw createNotFoundError("Journal entry not found");

  return buildEntryResponse(header, await selectEntryLines(databaseExecutor, [header.id]));
};

export const saveNewEntry = async ({ databaseExecutor, userId, request, post }: SaveNewEntryOptions) => {
  const { currency, base, exchangeRate } = await resolveEntryCurrency({
    databaseExecutor,
    userId,
    currencyCode: request.currency,
    exchangeRate: request.exchangeRate,
  });

  await assertLineAccounts({
    databaseExecutor,
    userId,
    lines: request.lines,
    allowedCurrencyIds: [currency.id, base.id],
  });

  if (post) assertBalanced(request.lines);

  const entryId = await insertEntry(databaseExecutor, {
    userId,
    entryDate: request.date,
    description: request.description,
    currencyId: currency.id,
    exchangeRate,
    reversesId: null,
  });

  await insertLines(databaseExecutor, { entryId, lines: buildNewLines(request.lines) });

  if (post) await markEntryPosted(databaseExecutor, entryId);

  return loadEntry(databaseExecutor, { userId, entryId });
};

export const createPostedEntry = async ({ database, logger, userId, request }: CreateEntryOptions) => {
  const entry = await runInTransaction({ database, logger }, (transaction) =>
    saveNewEntry({ databaseExecutor: transaction, userId, request, post: true })
  );

  logger.info(
    { entryId: entry.id, number: entry.number, total: entry.total, currency: entry.currency },
    "entry posted"
  );

  return entry;
};

export const getEntry = ({ database, logger, userId, entryId }: GetEntryOptions) =>
  runDatabaseQuery({ database, logger }, (databaseExecutor) => loadEntry(databaseExecutor, { userId, entryId }));

export const listEntries = ({ database, logger, userId, query }: ListEntriesOptions): Promise<JournalEntryPage> =>
  runDatabaseQuery({ database, logger }, async (databaseExecutor) => {
    const { rows, total } = await selectEntries(databaseExecutor, buildEntryListFilter(userId, query));

    const entryIds = rows.map((row) => row.id);
    const lines = await selectEntryLines(databaseExecutor, entryIds);

    return { items: buildEntryResponses(rows, lines), total, page: query.page, pageSize: query.pageSize };
  });
