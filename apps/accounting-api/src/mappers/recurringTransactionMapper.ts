import type { CurrencyCode, RecurringTransaction, RecurringTransactionStatus } from "@spiich/shared";
import { MONEY_SCALE } from "./constants.ts";
import type { RecurringTransactionLineRow, RecurringTransactionRow } from "../repositories/types.ts";
import { sumSide } from "./entryMapper.ts";
import type { RunDetails, RunEntryRequest } from "./types.ts";

const readTemplateStatus = ({ pausedAt, nextRunDate }: RecurringTransactionRow): RecurringTransactionStatus => {
  if (pausedAt) return "paused";

  return nextRunDate ? "active" : "finished";
};

export const buildRecurringTransactionResponse = (
  recurringTransaction: RecurringTransactionRow,
  lines: readonly RecurringTransactionLineRow[]
): RecurringTransaction => ({
  id: recurringTransaction.id,
  description: recurringTransaction.description,
  currency: recurringTransaction.currency as CurrencyCode,
  frequency: recurringTransaction.frequency,
  startDate: recurringTransaction.startDate,
  endDate: recurringTransaction.endDate,
  nextRunDate: recurringTransaction.nextRunDate,
  status: readTemplateStatus(recurringTransaction),
  total: sumSide(lines, "debit").toFixed(MONEY_SCALE),
  lines: lines.map(({ accountId, side, amount, memo }) => ({ accountId, side, amount, memo })),
});

export const buildRecurringTransactionResponses = (
  recurringTransactions: readonly RecurringTransactionRow[],
  lines: readonly RecurringTransactionLineRow[]
) =>
  recurringTransactions.map((recurringTransaction) =>
    buildRecurringTransactionResponse(
      recurringTransaction,
      lines.filter((line) => line.recurringTransactionId === recurringTransaction.id)
    )
  );

/** The draft a run saves, dated on the run with that day's rate. */
export const buildRunEntryRequest = (
  recurringTransaction: RecurringTransactionRow,
  lines: readonly RecurringTransactionLineRow[],
  { runDate, exchangeRate }: RunDetails
): RunEntryRequest => ({
  date: runDate,
  description: recurringTransaction.description,
  currency: recurringTransaction.currency,
  exchangeRate,
  lines: lines.map(({ accountId, side, amount, memo }) => ({ accountId, side, amount, memo })),
});
