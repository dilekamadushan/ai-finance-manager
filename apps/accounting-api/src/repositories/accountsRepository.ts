import type { CurrencyCode } from "@spiich/shared";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { accountsTable, currenciesTable, journalEntriesTable, journalLinesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type {
  AccountArchiveChange,
  AccountChanges,
  AccountRecord,
  AccountTreeNode,
  AccountRow,
  FindAccountFilter,
  FindAccountsFilter,
  AccountSummary,
  LineAccount,
  NewAccount,
  SelectAccountsFilter,
} from "./types.ts";

export const selectAccounts = (
  databaseExecutor: DatabaseExecutor,
  { userId, includeArchived, accountId }: SelectAccountsFilter
): Promise<AccountRow[]> =>
  databaseExecutor
    .select({
      id: accountsTable.id,
      code: accountsTable.code,
      name: accountsTable.name,
      type: accountsTable.type,
      parentId: accountsTable.parentId,
      currency: currenciesTable.code,
      archivedAt: accountsTable.archivedAt,
    })
    .from(accountsTable)
    .innerJoin(currenciesTable, eq(accountsTable.currencyId, currenciesTable.id))
    .where(
      and(
        eq(accountsTable.userId, userId),
        includeArchived ? undefined : isNull(accountsTable.archivedAt),
        accountId ? eq(accountsTable.id, accountId) : undefined
      )
    )
    .orderBy(asc(accountsTable.code));

export const findAccountsByIds = (
  databaseExecutor: DatabaseExecutor,
  { userId, accountIds }: FindAccountsFilter
): Promise<LineAccount[]> =>
  databaseExecutor
    .select({
      id: accountsTable.id,
      code: accountsTable.code,
      archivedAt: accountsTable.archivedAt,
      currencyId: accountsTable.currencyId,
    })
    .from(accountsTable)
    .where(and(eq(accountsTable.userId, userId), inArray(accountsTable.id, accountIds)));

export const insertAccount = async (databaseExecutor: DatabaseExecutor, account: NewAccount) => {
  const [inserted] = await databaseExecutor
    .insert(accountsTable)
    .values(account)
    .returning({ id: accountsTable.id, archivedAt: accountsTable.archivedAt });

  return inserted!;
};

export const findAccountSummary = async (
  databaseExecutor: DatabaseExecutor,
  { userId, accountId }: FindAccountFilter
): Promise<AccountSummary | null> => {
  const [accountSummary] = await databaseExecutor
    .select({
      accountId: accountsTable.id,
      code: accountsTable.code,
      name: accountsTable.name,
      type: accountsTable.type,
      currency: sql<CurrencyCode>`${currenciesTable.code}`,
    })
    .from(accountsTable)
    .innerJoin(currenciesTable, eq(accountsTable.currencyId, currenciesTable.id))
    .where(and(eq(accountsTable.id, accountId), eq(accountsTable.userId, userId)));

  return accountSummary ?? null;
};

/** Locks the account for the rest of the transaction, so two changes to it can't race. */
export const findAccountForUpdate = async (
  databaseExecutor: DatabaseExecutor,
  { userId, accountId }: FindAccountFilter
): Promise<AccountRecord | null> => {
  const [account] = await databaseExecutor
    .select({
      id: accountsTable.id,
      code: accountsTable.code,
      name: accountsTable.name,
      type: accountsTable.type,
      parentId: accountsTable.parentId,
      currencyId: accountsTable.currencyId,
      archivedAt: accountsTable.archivedAt,
    })
    .from(accountsTable)
    .where(and(eq(accountsTable.id, accountId), eq(accountsTable.userId, userId)))
    .for("update");

  return account ?? null;
};

/** Every account's parent, for checks on the tree (children, a parent inside its own branch). */
export const selectAccountTree = (databaseExecutor: DatabaseExecutor, userId: string): Promise<AccountTreeNode[]> =>
  databaseExecutor
    .select({ id: accountsTable.id, parentId: accountsTable.parentId, archivedAt: accountsTable.archivedAt })
    .from(accountsTable)
    .where(eq(accountsTable.userId, userId));

/** The user's accounts that appear on any entry line, draft or posted. */
export const selectAccountIdsWithEntries = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  const accountRows = await databaseExecutor
    .selectDistinct({ accountId: journalLinesTable.accountId })
    .from(journalLinesTable)
    .innerJoin(journalEntriesTable, eq(journalLinesTable.entryId, journalEntriesTable.id))
    .where(eq(journalEntriesTable.userId, userId));

  return accountRows.map((accountRow) => accountRow.accountId);
};

export const hasAccountEntries = async (databaseExecutor: DatabaseExecutor, accountId: string) => {
  const [usage] = await databaseExecutor
    .select({ hasEntries: sql<boolean>`true` })
    .from(journalLinesTable)
    .where(eq(journalLinesTable.accountId, accountId))
    .limit(1);

  return usage !== undefined;
};

export const updateAccountRow = async (
  databaseExecutor: DatabaseExecutor,
  accountId: string,
  changes: AccountChanges
) => {
  await databaseExecutor.update(accountsTable).set(changes).where(eq(accountsTable.id, accountId));
};

export const setAccountArchivedAt = async (
  databaseExecutor: DatabaseExecutor,
  { accountId, archivedAt }: AccountArchiveChange
) => {
  await databaseExecutor.update(accountsTable).set({ archivedAt }).where(eq(accountsTable.id, accountId));
};
