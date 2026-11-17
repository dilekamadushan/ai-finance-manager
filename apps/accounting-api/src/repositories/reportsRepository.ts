import { and, asc, eq, gte, lte, sql, type SQL } from "drizzle-orm";
import { accountsTable, journalEntriesTable, journalLinesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type {
  AccountTotalsFilter,
  AccountTotalsRow,
  LedgerLineRow,
  LedgerPageFilter,
  LedgerRange,
  LedgerSummaryRow,
  MonthlyAccountTotalsRow,
} from "./types.ts";

// A line in the base currency, unrounded: NUMERIC keeps it exact, so debits still equal credits after converting.
const baseAmount = sql`${journalLinesTable.amount} * ${journalEntriesTable.exchangeRate}`;

const buildSignedAmount = (normalSide: LedgerRange["normalSide"]) =>
  sql`CASE WHEN ${journalLinesTable.side} = ${normalSide} THEN ${baseAmount} ELSE -(${baseAmount}) END`;

const buildPostedConditions = ({ userId, from, to, accountId }: AccountTotalsFilter): SQL | undefined =>
  and(
    eq(journalEntriesTable.userId, userId),
    eq(journalEntriesTable.status, "posted"),
    to ? lte(journalEntriesTable.entryDate, to) : undefined,
    from ? gte(journalEntriesTable.entryDate, from) : undefined,
    accountId ? eq(accountsTable.id, accountId) : undefined
  );

/** Each account's posted debits and credits in the period; accounts without posted lines are left out. */
export const selectAccountTotals = (
  databaseExecutor: DatabaseExecutor,
  filter: AccountTotalsFilter
): Promise<AccountTotalsRow[]> =>
  databaseExecutor
    .select({
      accountId: accountsTable.id,
      code: accountsTable.code,
      name: accountsTable.name,
      type: accountsTable.type,
      debits: sql<string>`coalesce(sum(${baseAmount}) FILTER (WHERE ${journalLinesTable.side} = 'debit'), 0)::text`,
      credits: sql<string>`coalesce(sum(${baseAmount}) FILTER (WHERE ${journalLinesTable.side} = 'credit'), 0)::text`,
    })
    .from(journalLinesTable)
    .innerJoin(journalEntriesTable, eq(journalLinesTable.entryId, journalEntriesTable.id))
    .innerJoin(accountsTable, eq(journalLinesTable.accountId, accountsTable.id))
    .where(buildPostedConditions(filter))
    .groupBy(accountsTable.id)
    .orderBy(asc(accountsTable.code));

/** Each account's posted debits and credits per month ("2026-11") in the period; for the dashboard's trends. */
export const selectMonthlyAccountTotals = (
  databaseExecutor: DatabaseExecutor,
  filter: AccountTotalsFilter
): Promise<MonthlyAccountTotalsRow[]> => {
  const month = sql<string>`to_char(${journalEntriesTable.entryDate}, 'YYYY-MM')`;

  return databaseExecutor
    .select({
      month,
      accountId: accountsTable.id,
      code: accountsTable.code,
      name: accountsTable.name,
      type: accountsTable.type,
      debits: sql<string>`coalesce(sum(${baseAmount}) FILTER (WHERE ${journalLinesTable.side} = 'debit'), 0)::text`,
      credits: sql<string>`coalesce(sum(${baseAmount}) FILTER (WHERE ${journalLinesTable.side} = 'credit'), 0)::text`,
    })
    .from(journalLinesTable)
    .innerJoin(journalEntriesTable, eq(journalLinesTable.entryId, journalEntriesTable.id))
    .innerJoin(accountsTable, eq(journalLinesTable.accountId, accountsTable.id))
    .where(buildPostedConditions(filter))
    .groupBy(month, accountsTable.id)
    .orderBy(asc(month), asc(accountsTable.code));
};

/** The balance before the period and at its end, plus the period's debits, credits and number of lines. */
export const selectLedgerSummary = async (
  databaseExecutor: DatabaseExecutor,
  { userId, accountId, normalSide, from, to }: LedgerRange
): Promise<LedgerSummaryRow> => {
  const signedAmount = buildSignedAmount(normalSide);
  const openingBalance = from
    ? sql<string>`coalesce(sum(${signedAmount}) FILTER (WHERE ${journalEntriesTable.entryDate} < ${from}), 0)::text`
    : sql<string>`'0'`;
  const inPeriod = from ? sql`${journalEntriesTable.entryDate} >= ${from}` : sql`true`;
  const lineCount = sql<number>`(count(*) FILTER (WHERE ${inPeriod}))::int`;
  const periodDebits = sql<string>`coalesce(sum(${baseAmount}) FILTER (WHERE ${inPeriod} AND ${journalLinesTable.side} = 'debit'), 0)::text`;
  const periodCredits = sql<string>`coalesce(sum(${baseAmount}) FILTER (WHERE ${inPeriod} AND ${journalLinesTable.side} = 'credit'), 0)::text`;

  const [ledgerSummary] = await databaseExecutor
    .select({
      openingBalance,
      closingBalance: sql<string>`coalesce(sum(${signedAmount}), 0)::text`,
      periodDebits,
      periodCredits,
      lineCount,
    })
    .from(journalLinesTable)
    .innerJoin(journalEntriesTable, eq(journalLinesTable.entryId, journalEntriesTable.id))
    .where(and(eq(journalLinesTable.accountId, accountId), buildPostedConditions({ userId, from: null, to })));

  return ledgerSummary!;
};

/**
 * One page of the account's lines in the period, oldest first. The running balance is summed over every line up
 * to `to`, before the period is cut out, so it already includes the opening balance and is right on every page.
 */
export const selectLedgerLines = (
  databaseExecutor: DatabaseExecutor,
  { userId, accountId, normalSide, from, to, limit, offset }: LedgerPageFilter
): Promise<LedgerLineRow[]> => {
  const accountLines = databaseExecutor.$with("account_lines").as(
    databaseExecutor
      .select({
        entryId: sql<string>`${journalEntriesTable.id}`.as("entry_id"),
        number: sql<number>`${journalEntriesTable.number}`.as("number"),
        entryDate: sql<string>`${journalEntriesTable.entryDate}`.as("entry_date"),
        description: sql<string>`${journalEntriesTable.description}`.as("description"),
        side: sql<LedgerLineRow["side"]>`${journalLinesTable.side}`.as("side"),
        lineNo: sql<number>`${journalLinesTable.lineNo}`.as("line_no"),
        amount: sql<string>`(${baseAmount})::text`.as("amount"),
        balance: sql<string>`(sum(${buildSignedAmount(normalSide)}) OVER (
          ORDER BY ${journalEntriesTable.entryDate}, ${journalEntriesTable.number}, ${journalLinesTable.lineNo}
        ))::text`.as("balance"),
      })
      .from(journalLinesTable)
      .innerJoin(journalEntriesTable, eq(journalLinesTable.entryId, journalEntriesTable.id))
      .where(and(eq(journalLinesTable.accountId, accountId), buildPostedConditions({ userId, from: null, to })))
  );

  return databaseExecutor
    .with(accountLines)
    .select({
      entryId: accountLines.entryId,
      number: sql<string>`${accountLines.number}::text`,
      entryDate: sql<string>`${accountLines.entryDate}::text`,
      description: accountLines.description,
      side: accountLines.side,
      amount: accountLines.amount,
      balance: accountLines.balance,
    })
    .from(accountLines)
    .where(from ? sql`${accountLines.entryDate} >= ${from}` : undefined)
    .orderBy(asc(accountLines.entryDate), asc(accountLines.number), asc(accountLines.lineNo))
    .limit(limit)
    .offset(offset);
};
