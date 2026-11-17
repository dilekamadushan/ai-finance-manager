import { eq } from "drizzle-orm";
import { currenciesTable } from "../../../../src/db/schema/index.ts";
import {
  insertRecurringTransaction,
  replaceRecurringTransactionLines,
} from "../../../../src/repositories/recurringTransactionsRepository.ts";
import type { TestRecurringTransaction } from "./types.ts";

/** Saves a recurring transaction due from its start date; returns its id. */
export const insertTestRecurringTransaction = async ({
  context,
  description,
  currency,
  frequency,
  startDate,
  endDate,
  lines,
}: TestRecurringTransaction) => {
  const [currencyRow] = await context.dbClient
    .select({ id: currenciesTable.id })
    .from(currenciesTable)
    .where(eq(currenciesTable.code, currency));

  const recurringTransactionId = await insertRecurringTransaction(context.dbClient, {
    userId: context.userId,
    description,
    currencyId: currencyRow!.id,
    frequency,
    startDate,
    endDate: endDate ?? null,
    nextRunDate: startDate,
  });

  await replaceRecurringTransactionLines(context.dbClient, {
    recurringTransactionId,
    lines: lines.map((line, index) => ({ ...line, lineNo: index + 1, memo: null })),
  });

  return recurringTransactionId;
};
