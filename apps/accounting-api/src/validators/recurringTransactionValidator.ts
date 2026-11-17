import { createConflictError, createNotFoundError, createUnprocessableError } from "@spiich/errors";
import type { RecurringTransactionRow } from "../repositories/types.ts";
import { RECURRING_TRANSACTION_NOT_FOUND } from "./constants.ts";
import type { RecurringScheduleCheck } from "./types.ts";

/** Another user's recurring transaction is not found either, so both answer 404. */
export const assertRecurringTransactionFound = (
  recurringTransaction: RecurringTransactionRow | null
): RecurringTransactionRow => {
  if (!recurringTransaction) throw createNotFoundError(RECURRING_TRANSACTION_NOT_FOUND);

  return recurringTransaction;
};

/** The end date can't come before the start, and a recurring transaction must have at least one run. */
export const assertValidSchedule = ({ startDate, endDate }: RecurringScheduleCheck) => {
  if (endDate && endDate < startDate) {
    throw createUnprocessableError("The end date must be on or after the start date", [
      { field: "endDate", message: "Pick a date on or after the start date" },
    ]);
  }
};

export const assertCanPause = (recurringTransaction: RecurringTransactionRow) => {
  if (recurringTransaction.pausedAt) throw createConflictError("This recurring transaction is already paused");

  if (!recurringTransaction.nextRunDate) throw createConflictError("This recurring transaction has finished");
};

export const assertCanResume = (recurringTransaction: RecurringTransactionRow) => {
  if (!recurringTransaction.pausedAt) throw createConflictError("This recurring transaction isn't paused");
};

/** A recurring transaction in another currency needs a rate into the base currency for each run's date. */
export const assertRateFound = (rate: string | null, currencyCode: string) => {
  if (!rate) {
    throw createUnprocessableError(`No exchange rate for ${currencyCode} yet`, [
      { field: "currency", message: `Add a rate for ${currencyCode} first, or use the base currency` },
    ]);
  }

  return rate;
};
