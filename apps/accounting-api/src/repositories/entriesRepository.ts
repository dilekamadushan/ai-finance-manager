import { and, asc, count, desc, eq, gte, ilike, inArray, lte, or, sql, type SQL } from "drizzle-orm";
import { currenciesTable, journalEntriesTable, journalLinesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type {
  EntryHeader,
  EntryHeaderUpdate,
  EntryLineRow,
  EntryListFilter,
  EntryListRow,
  EntryRef,
  NewEntry,
  NewLines,
} from "./types.ts";

// The inner table is aliased, so the qualified outer column refers to the entry being selected.
const reversedById = sql<string | null>`(SELECT reversal.id FROM ${journalEntriesTable} AS reversal
  WHERE reversal.reverses_id = ${journalEntriesTable.id})`;

const debitTotal = sql<string>`(SELECT coalesce(sum(${journalLinesTable.amount}), 0)::text FROM ${journalLinesTable}
  WHERE ${journalLinesTable.entryId} = ${journalEntriesTable.id} AND ${journalLinesTable.side} = 'debit')`;

const headerColumns = {
  id: journalEntriesTable.id,
  number: journalEntriesTable.number,
  entryDate: journalEntriesTable.entryDate,
  description: journalEntriesTable.description,
  status: journalEntriesTable.status,
  currency: currenciesTable.code,
  exchangeRate: journalEntriesTable.exchangeRate,
  reversesId: journalEntriesTable.reversesId,
  reversedById,
  recurringTransactionId: journalEntriesTable.recurringTransactionId,
  postedAt: journalEntriesTable.postedAt,
  createdAt: journalEntriesTable.createdAt,
};

const buildStatusCondition = (status: EntryListFilter["status"]): SQL | undefined =>
  status === "all" ? undefined : eq(journalEntriesTable.status, status);

const buildListConditions = ({ userId, status, search, from, to }: EntryListFilter) =>
  and(
    eq(journalEntriesTable.userId, userId),
    buildStatusCondition(status),
    search
      ? or(ilike(journalEntriesTable.description, `%${search}%`), sql`${journalEntriesTable.number}::text = ${search}`)
      : undefined,
    from ? gte(journalEntriesTable.entryDate, from) : undefined,
    to ? lte(journalEntriesTable.entryDate, to) : undefined
  );

export const insertEntry = async (databaseExecutor: DatabaseExecutor, entry: NewEntry) => {
  const [inserted] = await databaseExecutor
    .insert(journalEntriesTable)
    .values(entry)
    .returning({ id: journalEntriesTable.id });

  return inserted!.id;
};

export const insertLines = async (databaseExecutor: DatabaseExecutor, { entryId, lines }: NewLines) => {
  await databaseExecutor.insert(journalLinesTable).values(lines.map((line) => ({ ...line, entryId })));
};

export const updateEntryHeader = async (
  databaseExecutor: DatabaseExecutor,
  { entryId, entryDate, description, currencyId, exchangeRate }: EntryHeaderUpdate
) => {
  await databaseExecutor
    .update(journalEntriesTable)
    .set({ entryDate, description, currencyId, exchangeRate })
    .where(eq(journalEntriesTable.id, entryId));
};

export const deleteEntryLines = async (databaseExecutor: DatabaseExecutor, entryId: string) => {
  await databaseExecutor.delete(journalLinesTable).where(eq(journalLinesTable.entryId, entryId));
};

/** Locks the entry row until the transaction ends, so two requests can't post or reverse it at once. */
export const findEntryForUpdate = async (databaseExecutor: DatabaseExecutor, { userId, entryId }: EntryRef) => {
  const [entry] = await databaseExecutor
    .select({ id: journalEntriesTable.id, status: journalEntriesTable.status })
    .from(journalEntriesTable)
    .where(and(eq(journalEntriesTable.id, entryId), eq(journalEntriesTable.userId, userId)))
    .for("update");

  return entry ?? null;
};

export const markEntryPosted = async (databaseExecutor: DatabaseExecutor, entryId: string) => {
  await databaseExecutor
    .update(journalEntriesTable)
    .set({ status: "posted", postedAt: sql`now()` })
    .where(eq(journalEntriesTable.id, entryId));
};

export const findEntryHeader = async (
  databaseExecutor: DatabaseExecutor,
  { userId, entryId }: EntryRef
): Promise<EntryHeader | null> => {
  const [entry] = await databaseExecutor
    .select(headerColumns)
    .from(journalEntriesTable)
    .innerJoin(currenciesTable, eq(journalEntriesTable.currencyId, currenciesTable.id))
    .where(and(eq(journalEntriesTable.id, entryId), eq(journalEntriesTable.userId, userId)));

  return entry ?? null;
};

export const selectEntryLines = (databaseExecutor: DatabaseExecutor, entryIds: string[]): Promise<EntryLineRow[]> =>
  databaseExecutor
    .select({
      entryId: journalLinesTable.entryId,
      lineNo: journalLinesTable.lineNo,
      accountId: journalLinesTable.accountId,
      side: journalLinesTable.side,
      amount: journalLinesTable.amount,
      memo: journalLinesTable.memo,
    })
    .from(journalLinesTable)
    .where(inArray(journalLinesTable.entryId, entryIds))
    .orderBy(asc(journalLinesTable.entryId), asc(journalLinesTable.lineNo));

export const selectEntries = async (databaseExecutor: DatabaseExecutor, filter: EntryListFilter) => {
  const conditions = buildListConditions(filter);

  const rows: EntryListRow[] = await databaseExecutor
    .select({ ...headerColumns, total: debitTotal })
    .from(journalEntriesTable)
    .innerJoin(currenciesTable, eq(journalEntriesTable.currencyId, currenciesTable.id))
    .where(conditions)
    .orderBy(desc(journalEntriesTable.entryDate), desc(journalEntriesTable.number))
    .limit(filter.limit)
    .offset(filter.offset);
  const [{ total }] = await databaseExecutor.select({ total: count() }).from(journalEntriesTable).where(conditions);

  return { rows, total };
};

export const countDraftEntries = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  const [{ draftCount }] = await databaseExecutor
    .select({ draftCount: count() })
    .from(journalEntriesTable)
    .where(and(eq(journalEntriesTable.userId, userId), eq(journalEntriesTable.status, "draft")));

  return draftCount;
};
