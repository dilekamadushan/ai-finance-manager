import { DomainError } from "@spiich/errors";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { runInTransaction } from "../db/runInTransaction.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import { buildNewLines } from "../mappers/entryMapper.ts";
import {
  buildRecurringTransactionResponse,
  buildRecurringTransactionResponses,
} from "../mappers/recurringTransactionMapper.ts";
import {
  findRecurringTransactionForUpdate,
  hasRecurringEntryOn,
  insertRecurringTransaction,
  replaceRecurringTransactionLines,
  selectRecurringTransactions,
  selectRecurringTransactionLines,
  setRecurringTransactionSchedule,
  updateRecurringTransaction,
} from "../repositories/recurringTransactionsRepository.ts";
import type { RecurringTransactionRef } from "../repositories/types.ts";
import { assertBalanced } from "../validators/entryValidator.ts";
import {
  assertCanPause,
  assertCanResume,
  assertRecurringTransactionFound,
  assertValidSchedule,
} from "../validators/recurringTransactionValidator.ts";
import { checkLineAccounts } from "./entriesService.ts";
import {
  getFirstRunFrom,
  getRunAfter,
  loadRunCurrency,
  runRecurringTransaction,
} from "./recurringTransactionRunsService.ts";
import { getTodayIsoDate } from "@spiich/shared";
import type {
  ListRecurringOptions,
  OpenRunSearch,
  RecurringContext,
  RecurringActionOptions,
  RecurringTransactionInput,
  ReplaceRecurringOptions,
  SaveRecurringOptions,
} from "./types.ts";

/** The recurring transaction as the API returns it, read inside the transaction that just changed it. */
const loadRecurringTransaction = async (
  databaseExecutor: DatabaseExecutor,
  recurringTransactionRef: RecurringTransactionRef
) => {
  const recurringTransaction = await findRecurringTransactionForUpdate(databaseExecutor, recurringTransactionRef);
  const lines = await selectRecurringTransactionLines(databaseExecutor, [
    recurringTransactionRef.recurringTransactionId,
  ]);

  return buildRecurringTransactionResponse(assertRecurringTransactionFound(recurringTransaction), lines);
};

/** The first run from `date` that doesn't have its draft yet, so "next run" never shows a date already done. */
const findNextOpenRun = async (
  databaseExecutor: DatabaseExecutor,
  recurringTransaction: OpenRunSearch,
  date: string
) => {
  const firstRun = getFirstRunFrom(recurringTransaction, date);
  const alreadyMade = firstRun ? await hasRecurringEntryOn(databaseExecutor, recurringTransaction.id, firstRun) : false;

  return firstRun && alreadyMade ? getRunAfter(recurringTransaction, firstRun) : firstRun;
};

/** Currency (with a rate in effect today) and accounts are checked like an entry's, so its drafts can be posted. */
const checkRecurringTransactionContent = async (
  databaseExecutor: DatabaseExecutor,
  userId: string,
  request: RecurringTransactionInput
) => {
  const entryCurrency = await loadRunCurrency(databaseExecutor, {
    userId,
    currencyCode: request.currency,
    onDate: getTodayIsoDate(),
  });

  await checkLineAccounts(databaseExecutor, { userId, lines: request.lines, entryCurrency });

  return entryCurrency;
};

/** Saves any draft already due, so one starting today doesn't wait for the hourly run. */
const runDueDraftsNow = async (
  { dbClient, logger }: RecurringContext,
  recurringTransactionRef: RecurringTransactionRef
) => {
  // The recurring transaction is saved either way; a run that can't save its draft is tried again by the schedule.
  try {
    await runRecurringTransaction({ dbClient, logger, today: getTodayIsoDate() }, recurringTransactionRef);
  } catch (error) {
    // A database failure was already logged once at error where it happened; a refused run is logged here.
    if (error instanceof DomainError) {
      logger.warn({ err: error, ...recurringTransactionRef }, "recurring transaction run failed");
    }
  }

  const [recurringTransaction, lines] = await runDatabaseQuery(
    { dbClient, logger, operation: "runDueDraftsNow" },
    (databaseExecutor) =>
      Promise.all([
        findRecurringTransactionForUpdate(databaseExecutor, recurringTransactionRef),
        selectRecurringTransactionLines(databaseExecutor, [recurringTransactionRef.recurringTransactionId]),
      ])
  );

  return buildRecurringTransactionResponse(assertRecurringTransactionFound(recurringTransaction), lines);
};

export const listRecurringTransactions = async ({ dbClient, logger, userId }: ListRecurringOptions) => {
  const recurringTransactions = await runDatabaseQuery(
    { dbClient, logger, operation: "listRecurringTransactions" },
    (databaseExecutor) => selectRecurringTransactions(databaseExecutor, userId)
  );
  const lines = await runDatabaseQuery(
    { dbClient, logger, operation: "listRecurringTransactions" },
    (databaseExecutor) =>
      selectRecurringTransactionLines(
        databaseExecutor,
        recurringTransactions.map((recurringTransaction) => recurringTransaction.id)
      )
  );

  return buildRecurringTransactionResponses(recurringTransactions, lines);
};

// Balance and dates need no database, so they're refused before a transaction opens.
export const createRecurringTransaction = async ({ dbClient, logger, userId, request }: SaveRecurringOptions) => {
  assertBalanced(request.lines);
  assertValidSchedule(request);

  const recurringTransaction = await runInTransaction(
    { dbClient, logger, operation: "createRecurringTransaction" },
    async (transaction) => {
      const entryCurrency = await checkRecurringTransactionContent(transaction, userId, request);
      const endDate = request.endDate ?? null;

      const recurringTransactionId = await insertRecurringTransaction(transaction, {
        userId,
        description: request.description,
        currencyId: entryCurrency.currency.id,
        frequency: request.frequency,
        startDate: request.startDate,
        endDate,
        nextRunDate: getFirstRunFrom({ ...request, endDate }, request.startDate),
      });

      await replaceRecurringTransactionLines(transaction, {
        recurringTransactionId,
        lines: buildNewLines(request.lines),
      });

      return loadRecurringTransaction(transaction, { userId, recurringTransactionId });
    }
  );

  logger.info(
    { recurringTransactionId: recurringTransaction.id, frequency: recurringTransaction.frequency },
    "recurring transaction created"
  );

  return runDueDraftsNow({ dbClient, logger }, { userId, recurringTransactionId: recurringTransaction.id });
};

// An edit applies from today on: drafts already made stay, and missed past runs aren't backfilled.
export const replaceRecurringTransaction = async ({
  dbClient,
  logger,
  userId,
  recurringTransactionId,
  request,
}: ReplaceRecurringOptions) => {
  assertBalanced(request.lines);
  assertValidSchedule(request);

  const recurringTransaction = await runInTransaction(
    { dbClient, logger, operation: "replaceRecurringTransaction" },
    async (transaction) => {
      const lockedRecurringTransaction = await findRecurringTransactionForUpdate(transaction, {
        userId,
        recurringTransactionId,
      });

      assertRecurringTransactionFound(lockedRecurringTransaction);

      const entryCurrency = await checkRecurringTransactionContent(transaction, userId, request);
      const endDate = request.endDate ?? null;
      const firstRunFrom = request.startDate > getTodayIsoDate() ? request.startDate : getTodayIsoDate();
      const nextRunDate = await findNextOpenRun(
        transaction,
        { ...request, endDate, id: recurringTransactionId },
        firstRunFrom
      );

      await updateRecurringTransaction(transaction, {
        recurringTransactionId,
        description: request.description,
        currencyId: entryCurrency.currency.id,
        frequency: request.frequency,
        startDate: request.startDate,
        endDate,
        nextRunDate,
      });

      await replaceRecurringTransactionLines(transaction, {
        recurringTransactionId,
        lines: buildNewLines(request.lines),
      });

      return loadRecurringTransaction(transaction, { userId, recurringTransactionId });
    }
  );

  logger.info({ recurringTransactionId: recurringTransaction.id }, "recurring transaction updated");

  return runDueDraftsNow({ dbClient, logger }, { userId, recurringTransactionId });
};

export const pauseRecurringTransaction = async ({
  dbClient,
  logger,
  userId,
  recurringTransactionId,
}: RecurringActionOptions) => {
  const recurringTransaction = await runInTransaction(
    { dbClient, logger, operation: "pauseRecurringTransaction" },
    async (transaction) => {
      const lockedRecurringTransaction = await findRecurringTransactionForUpdate(transaction, {
        userId,
        recurringTransactionId,
      });
      const currentRecurringTransaction = assertRecurringTransactionFound(lockedRecurringTransaction);

      assertCanPause(currentRecurringTransaction);

      await setRecurringTransactionSchedule(transaction, {
        recurringTransactionId,
        nextRunDate: currentRecurringTransaction.nextRunDate,
        pausedAt: new Date(),
      });

      return loadRecurringTransaction(transaction, { userId, recurringTransactionId });
    }
  );

  logger.info({ recurringTransactionId }, "recurring transaction paused");

  return recurringTransaction;
};

// Runs missed while paused are skipped: resuming carries on from today, not with a pile of old drafts.
export const resumeRecurringTransaction = async ({
  dbClient,
  logger,
  userId,
  recurringTransactionId,
}: RecurringActionOptions) => {
  const recurringTransaction = await runInTransaction(
    { dbClient, logger, operation: "resumeRecurringTransaction" },
    async (transaction) => {
      const lockedRecurringTransaction = await findRecurringTransactionForUpdate(transaction, {
        userId,
        recurringTransactionId,
      });
      const currentRecurringTransaction = assertRecurringTransactionFound(lockedRecurringTransaction);

      assertCanResume(currentRecurringTransaction);

      const nextRunDate = await findNextOpenRun(transaction, currentRecurringTransaction, getTodayIsoDate());

      await setRecurringTransactionSchedule(transaction, {
        recurringTransactionId,
        nextRunDate,
        pausedAt: null,
      });

      return loadRecurringTransaction(transaction, { userId, recurringTransactionId });
    }
  );

  logger.info({ recurringTransactionId: recurringTransaction.id }, "recurring transaction resumed");

  return runDueDraftsNow({ dbClient, logger }, { userId, recurringTransactionId });
};
