import type { JournalEntryPage } from "@spiich/shared";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { runInTransaction } from "../db/runInTransaction.ts";
import { sendLedgerChange } from "../repositories/changesRepository.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import {
  buildEntryListFilter,
  buildEntryResponse,
  buildEntryResponses,
  buildNewLines,
} from "../mappers/entryMapper.ts";
import { findAccountsByIds } from "../repositories/accountsRepository.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { findExchangeRate } from "../repositories/exchangeRatesRepository.ts";
import {
  findEntryHeader,
  insertEntry,
  insertLines,
  markEntryPosted,
  selectEntries,
  selectEntryLines,
} from "../repositories/entriesRepository.ts";
import type { EntryRef } from "../repositories/types.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import {
  assertBalanced,
  assertEntryCurrency,
  assertEntryFound,
  assertLineAccounts,
  assertRateFound,
} from "../validators/entryValidator.ts";
import type {
  CreateEntryOptions,
  EntryCurrencyRequest,
  GetEntryOptions,
  LineAccountsRequest,
  ListEntriesOptions,
  SavedEntryCurrencyRequest,
  SaveNewEntryOptions,
} from "./types.ts";
import { BASE_CURRENCY_RATE } from "./constants.ts";

/** The entry's currency and the stored rate into the base currency on `onDate` ("1" in the base currency). */
export const loadEntryCurrency = async (
  databaseExecutor: DatabaseExecutor,
  { userId, currencyCode, onDate }: EntryCurrencyRequest
) => {
  const baseCurrency = await findUserBaseCurrency(databaseExecutor, userId);

  let currency = baseCurrency;

  if (currencyCode) currency = await findCurrencyByCode(databaseExecutor, currencyCode);

  if (!baseCurrency || !currency || currency.id === baseCurrency.id) {
    return assertEntryCurrency({ base: baseCurrency, currency, exchangeRate: BASE_CURRENCY_RATE });
  }

  const storedRate = await findExchangeRate(databaseExecutor, {
    fromCurrencyId: currency.id,
    toCurrencyId: baseCurrency.id,
    onDate,
  });

  const { rate } = assertRateFound(storedRate, { currencyCode: currency.code, onDate });

  return assertEntryCurrency({ base: baseCurrency, currency, exchangeRate: rate });
};

/** A saved draft's currency with the rate it was saved with, so posting never changes its amounts. */
export const loadSavedEntryCurrency = async (
  databaseExecutor: DatabaseExecutor,
  { userId, currencyCode, exchangeRate }: SavedEntryCurrencyRequest
) => {
  const baseCurrency = await findUserBaseCurrency(databaseExecutor, userId);
  const entryCurrency = await findCurrencyByCode(databaseExecutor, currencyCode);

  return assertEntryCurrency({ base: baseCurrency, currency: entryCurrency, exchangeRate });
};

/** Reads the accounts the lines use, then checks each one can be used in this entry. */
export const checkLineAccounts = async (
  databaseExecutor: DatabaseExecutor,
  { userId, lines, entryCurrency }: LineAccountsRequest
) => {
  const accountIds = [...new Set(lines.map((line) => line.accountId))];
  const lineAccounts = await findAccountsByIds(databaseExecutor, { userId, accountIds });

  assertLineAccounts({ lines, accounts: lineAccounts, entryCurrency });
};

/** The entry as the API returns it, read inside the transaction that just wrote it. */
export const loadEntry = async (databaseExecutor: DatabaseExecutor, entryRef: EntryRef) => {
  const entryHeader = await findEntryHeader(databaseExecutor, entryRef);

  const savedHeader = assertEntryFound(entryHeader);
  const entryLines = await selectEntryLines(databaseExecutor, [savedHeader.id]);

  return buildEntryResponse(savedHeader, entryLines);
};

export const saveNewEntry = async ({
  databaseExecutor,
  userId,
  request,
  post,
  recurringTransactionId,
}: SaveNewEntryOptions) => {
  const entryCurrency = await loadEntryCurrency(databaseExecutor, {
    userId,
    currencyCode: request.currency,
    onDate: request.date,
  });

  await checkLineAccounts(databaseExecutor, { userId, lines: request.lines, entryCurrency });

  const entryId = await insertEntry(databaseExecutor, {
    userId,
    entryDate: request.date,
    description: request.description,
    currencyId: entryCurrency.currency.id,
    exchangeRate: entryCurrency.exchangeRate,
    reversesId: null,
    recurringTransactionId: recurringTransactionId ?? null,
  });

  await insertLines(databaseExecutor, { entryId, lines: buildNewLines(request.lines) });

  if (post) await markEntryPosted(databaseExecutor, entryId);

  await sendLedgerChange(databaseExecutor, userId);

  return loadEntry(databaseExecutor, { userId, entryId });
};

// The balance needs no database, so an unbalanced entry is refused before a transaction is opened.
export const createPostedEntry = async ({ dbClient, logger, userId, request }: CreateEntryOptions) => {
  assertBalanced(request.lines);

  const postedEntry = await runInTransaction({ dbClient, logger, operation: "createPostedEntry" }, (transaction) =>
    saveNewEntry({ databaseExecutor: transaction, userId, request, post: true })
  );

  logger.info(
    { entryId: postedEntry.id, number: postedEntry.number, total: postedEntry.total, currency: postedEntry.currency },
    "entry posted"
  );

  return postedEntry;
};

/** Another user's entry is not found either, so both answer 404. */
export const getEntry = async ({ dbClient, logger, userId, entryId }: GetEntryOptions) => {
  const [entryHeader, entryLines] = await runDatabaseQuery(
    { dbClient, logger, operation: "getEntry" },
    (databaseExecutor) =>
      Promise.all([
        findEntryHeader(databaseExecutor, { userId, entryId }),
        selectEntryLines(databaseExecutor, [entryId]),
      ])
  );
  const foundHeader = assertEntryFound(entryHeader);

  return buildEntryResponse(foundHeader, entryLines);
};

export const listEntries = async ({
  dbClient,
  logger,
  userId,
  query,
}: ListEntriesOptions): Promise<JournalEntryPage> => {
  const entryListFilter = buildEntryListFilter(userId, query);

  const { entryRows, entryLines, total } = await runDatabaseQuery(
    { dbClient, logger, operation: "listEntries" },
    async (databaseExecutor) => {
      const { rows: matchingEntries, total: matchingTotal } = await selectEntries(databaseExecutor, entryListFilter);
      const matchingLines = await selectEntryLines(
        databaseExecutor,
        matchingEntries.map((matchingEntry) => matchingEntry.id)
      );

      return { entryRows: matchingEntries, entryLines: matchingLines, total: matchingTotal };
    }
  );

  return { items: buildEntryResponses(entryRows, entryLines), total, page: query.page, pageSize: query.pageSize };
};
