import { and, asc, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import {
  currenciesTable,
  journalEntriesTable,
  recurringTransactionLinesTable,
  recurringTransactionsTable,
} from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type {
  NewRecurringTransaction,
  RecurringTransactionLineRow,
  RecurringTransactionRow,
  RecurringTransactionUpdate,
  RecurringTransactionLines,
  RecurringTransactionRef,
  RecurringTransactionSchedule,
} from "./types.ts";

const templateColumns = {
  id: recurringTransactionsTable.id,
  userId: recurringTransactionsTable.userId,
  description: recurringTransactionsTable.description,
  currency: currenciesTable.code,
  currencyId: recurringTransactionsTable.currencyId,
  frequency: recurringTransactionsTable.frequency,
  startDate: recurringTransactionsTable.startDate,
  endDate: recurringTransactionsTable.endDate,
  nextRunDate: recurringTransactionsTable.nextRunDate,
  pausedAt: recurringTransactionsTable.pausedAt,
};

export const selectRecurringTransactions = (
  databaseExecutor: DatabaseExecutor,
  userId: string
): Promise<RecurringTransactionRow[]> =>
  databaseExecutor
    .select(templateColumns)
    .from(recurringTransactionsTable)
    .innerJoin(currenciesTable, eq(recurringTransactionsTable.currencyId, currenciesTable.id))
    .where(eq(recurringTransactionsTable.userId, userId))
    .orderBy(asc(recurringTransactionsTable.description));

/** Locks the recurring transaction for the rest of the transaction, so an edit and a scheduled run can't race. */
export const findRecurringTransactionForUpdate = async (
  databaseExecutor: DatabaseExecutor,
  { userId, recurringTransactionId }: RecurringTransactionRef
): Promise<RecurringTransactionRow | null> => {
  // The currency comes from a subquery, so only the recurring transaction row is locked, not the shared currency row.
  const [recurringTransaction] = await databaseExecutor
    .select({
      ...templateColumns,
      currency: sql<string>`(SELECT ${currenciesTable.code} FROM ${currenciesTable} WHERE ${currenciesTable.id} = ${recurringTransactionsTable.currencyId})`,
    })
    .from(recurringTransactionsTable)
    .where(
      and(eq(recurringTransactionsTable.id, recurringTransactionId), eq(recurringTransactionsTable.userId, userId))
    )
    .for("update");

  return recurringTransaction ?? null;
};

export const selectRecurringTransactionLines = (
  databaseExecutor: DatabaseExecutor,
  templateIds: string[]
): Promise<RecurringTransactionLineRow[]> =>
  templateIds.length === 0
    ? Promise.resolve([])
    : databaseExecutor
        .select({
          recurringTransactionId: recurringTransactionLinesTable.recurringTransactionId,
          lineNo: recurringTransactionLinesTable.lineNo,
          accountId: recurringTransactionLinesTable.accountId,
          side: recurringTransactionLinesTable.side,
          amount: recurringTransactionLinesTable.amount,
          memo: recurringTransactionLinesTable.memo,
        })
        .from(recurringTransactionLinesTable)
        .where(inArray(recurringTransactionLinesTable.recurringTransactionId, templateIds))
        .orderBy(asc(recurringTransactionLinesTable.lineNo));

/** Every user's active recurring transactions with a run due by `today`. */
export const selectDueRecurringTransactions = (
  databaseExecutor: DatabaseExecutor,
  today: string
): Promise<RecurringTransactionRef[]> =>
  databaseExecutor
    .select({ userId: recurringTransactionsTable.userId, recurringTransactionId: recurringTransactionsTable.id })
    .from(recurringTransactionsTable)
    .where(and(lte(recurringTransactionsTable.nextRunDate, today), isNull(recurringTransactionsTable.pausedAt)));

export const hasRecurringEntryOn = async (
  databaseExecutor: DatabaseExecutor,
  recurringTransactionId: string,
  entryDate: string
) => {
  const [entry] = await databaseExecutor
    .select({ id: journalEntriesTable.id })
    .from(journalEntriesTable)
    .where(
      and(
        eq(journalEntriesTable.recurringTransactionId, recurringTransactionId),
        eq(journalEntriesTable.entryDate, entryDate)
      )
    )
    .limit(1);

  return entry !== undefined;
};

export const insertRecurringTransaction = async (
  databaseExecutor: DatabaseExecutor,
  recurringTransaction: NewRecurringTransaction
) => {
  const [inserted] = await databaseExecutor
    .insert(recurringTransactionsTable)
    .values(recurringTransaction)
    .returning({ id: recurringTransactionsTable.id });

  return inserted!.id;
};

export const updateRecurringTransaction = async (
  databaseExecutor: DatabaseExecutor,
  { recurringTransactionId, ...recurringTransaction }: RecurringTransactionUpdate
) => {
  await databaseExecutor
    .update(recurringTransactionsTable)
    .set(recurringTransaction)
    .where(eq(recurringTransactionsTable.id, recurringTransactionId));
};

/** Replaces the recurring transaction's lines, e.g. after an edit. */
export const replaceRecurringTransactionLines = async (
  databaseExecutor: DatabaseExecutor,
  { recurringTransactionId, lines }: RecurringTransactionLines
) => {
  await databaseExecutor
    .delete(recurringTransactionLinesTable)
    .where(eq(recurringTransactionLinesTable.recurringTransactionId, recurringTransactionId));

  await databaseExecutor
    .insert(recurringTransactionLinesTable)
    .values(lines.map((line) => ({ ...line, recurringTransactionId })));
};

export const setRecurringTransactionSchedule = async (
  databaseExecutor: DatabaseExecutor,
  { recurringTransactionId, nextRunDate, pausedAt }: RecurringTransactionSchedule
) => {
  await databaseExecutor
    .update(recurringTransactionsTable)
    .set({ nextRunDate, pausedAt })
    .where(eq(recurringTransactionsTable.id, recurringTransactionId));
};
