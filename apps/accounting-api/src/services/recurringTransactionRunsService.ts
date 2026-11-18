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
import { MAX_RUNS_PER_RECURRING_TRANSACTION } from "./constants.ts";
import { saveNewEntry } from "./entriesService.ts";
import type { RecurringRunOptions, RunSchedule } from "./types.ts";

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
        await saveNewEntry({
          databaseExecutor: transaction,
          userId: recurringTransaction.userId,
          request: buildRunEntryRequest(recurringTransaction, lines, runDate),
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
