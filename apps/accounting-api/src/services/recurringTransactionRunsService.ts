import {
  DAYS_PER_WEEK,
  MONTHS_PER_YEAR,
  addDays,
  addMonths,
  getMonthStart,
  getSameDayInMonth,
  type RecurringFrequency,
} from "@spiich/shared";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { runInTransaction } from "../db/runInTransaction.ts";
import { buildRunEntryRequest } from "../mappers/recurringTransactionMapper.ts";
import {
  findRecurringTransactionForUpdate,
  hasRecurringEntryOn,
  selectDueRecurringTransactions,
  selectRecurringTransactionLines,
  setRecurringTransactionSchedule,
} from "../repositories/recurringTransactionsRepository.ts";
import type { RecurringTransactionRef } from "../repositories/types.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { findExchangeRate } from "../repositories/exchangeRatesRepository.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import { assertEntryCurrency } from "../validators/entryValidator.ts";
import { assertRateFound } from "../validators/recurringTransactionValidator.ts";
import { MAX_RUNS_PER_RECURRING_TRANSACTION } from "./constants.ts";
import { saveNewEntry } from "./entriesService.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { RecurringRunOptions, RunCurrencyRequest, RunSchedule } from "./types.ts";

const MONTHS_BETWEEN_RUNS: Record<Exclude<RecurringFrequency, "weekly">, number> = {
  monthly: 1,
  yearly: MONTHS_PER_YEAR,
};

/** The run after `runDate`: a week later, or the start date's day of the month (the last day when shorter). */
const getNextRunDate = ({ frequency, startDate }: RunSchedule, runDate: string) => {
  if (frequency === "weekly") return addDays(runDate, DAYS_PER_WEEK);

  return getSameDayInMonth(addMonths(getMonthStart(runDate), MONTHS_BETWEEN_RUNS[frequency]), startDate);
};

const limitToEndDate = (schedule: RunSchedule, runDate: string) =>
  schedule.endDate && runDate > schedule.endDate ? null : runDate;

/** The run after `runDate`, or null once that is past the end date. */
export const getRunAfter = (schedule: RunSchedule, runDate: string) =>
  limitToEndDate(schedule, getNextRunDate(schedule, runDate));

/** The first run on or after `date`, counting from the start date, or null once that is past the end date. */
export const getFirstRunFrom = (schedule: RunSchedule, date: string) => {
  let runDate = schedule.startDate;

  while (runDate < date) runDate = getNextRunDate(schedule, runDate);

  return limitToEndDate(schedule, runDate);
};

/** The currency and its rate into the base currency on `onDate` ("1" in the base currency). */
export const loadRunCurrency = async (
  databaseExecutor: DatabaseExecutor,
  { userId, currencyCode, onDate }: RunCurrencyRequest
) => {
  const baseCurrency = await findUserBaseCurrency(databaseExecutor, userId);

  let currency = baseCurrency;

  if (currencyCode) currency = await findCurrencyByCode(databaseExecutor, currencyCode);

  if (!baseCurrency || !currency || currency.id === baseCurrency.id) {
    return assertEntryCurrency({ base: baseCurrency, currency, exchangeRate: "1" });
  }

  const rate = await findExchangeRate(databaseExecutor, {
    fromCurrencyId: currency.id,
    toCurrencyId: baseCurrency.id,
    onDate,
  });

  return assertEntryCurrency({ base: baseCurrency, currency, exchangeRate: assertRateFound(rate, currency.code) });
};

/** Saves each draft due by `today` on the locked recurring transaction; returns how many were saved. */
export const runRecurringTransaction = async (
  { dbClient, logger, today }: RecurringRunOptions,
  recurringTransactionRef: RecurringTransactionRef
) =>
  runInTransaction({ dbClient, logger, operation: "runRecurringTransaction" }, async (transaction) => {
    const recurringTransaction = await findRecurringTransactionForUpdate(transaction, recurringTransactionRef);

    if (
      !recurringTransaction ||
      recurringTransaction.pausedAt ||
      !recurringTransaction.nextRunDate ||
      recurringTransaction.nextRunDate > today
    ) {
      return 0;
    }

    const lines = await selectRecurringTransactionLines(transaction, [recurringTransaction.id]);

    let runDate: string | null = recurringTransaction.nextRunDate;
    let draftCount = 0;

    for (let runs = 0; runDate && runDate <= today && runs < MAX_RUNS_PER_RECURRING_TRANSACTION; runs++) {
      const alreadyMade = await hasRecurringEntryOn(transaction, recurringTransaction.id, runDate);

      if (!alreadyMade) {
        const entryCurrency = await loadRunCurrency(transaction, {
          userId: recurringTransaction.userId,
          currencyCode: recurringTransaction.currency,
          onDate: runDate,
        });

        await saveNewEntry({
          databaseExecutor: transaction,
          userId: recurringTransaction.userId,
          request: buildRunEntryRequest(recurringTransaction, lines, {
            runDate,
            exchangeRate: entryCurrency.exchangeRate,
          }),
          post: false,
          recurringTransactionId: recurringTransaction.id,
        });

        draftCount++;
      }

      runDate = getRunAfter(recurringTransaction, runDate);
    }

    await setRecurringTransactionSchedule(transaction, {
      recurringTransactionId: recurringTransaction.id,
      nextRunDate: runDate,
      pausedAt: null,
    });

    return draftCount;
  });

/** Runs each due recurring transaction on its own; one that fails is logged and skipped. */
export const runDueRecurringTransactions = async (options: RecurringRunOptions) => {
  const { dbClient, logger, today } = options;
  const dueTemplates = await runDatabaseQuery(
    { dbClient, logger, operation: "runDueRecurringTransactions" },
    (databaseExecutor) => selectDueRecurringTransactions(databaseExecutor, today)
  );

  let draftCount = 0;

  for (const recurringTransactionRef of dueTemplates) {
    try {
      draftCount += await runRecurringTransaction(options, recurringTransactionRef);
    } catch (error) {
      logger.warn(
        { err: error, recurringTransactionId: recurringTransactionRef.recurringTransactionId },
        "recurring transaction run failed"
      );
    }
  }

  if (draftCount > 0) logger.info({ draftCount, templateCount: dueTemplates.length }, "recurring drafts created");

  return draftCount;
};
