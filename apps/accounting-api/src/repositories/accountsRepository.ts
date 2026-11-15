import { and, asc, eq, inArray, isNull } from "drizzle-orm";
import { accountsTable, currenciesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type {
  AccountLookup,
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
  { userId, includeArchived }: SelectAccountsFilter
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
    .where(and(eq(accountsTable.userId, userId), includeArchived ? undefined : isNull(accountsTable.archivedAt)))
    .orderBy(asc(accountsTable.code));

export const findAccount = async (
  databaseExecutor: DatabaseExecutor,
  { userId, accountId }: FindAccountFilter
): Promise<AccountLookup | null> => {
  const [account] = await databaseExecutor
    .select({ id: accountsTable.id, type: accountsTable.type, archivedAt: accountsTable.archivedAt })
    .from(accountsTable)
    .where(and(eq(accountsTable.id, accountId), eq(accountsTable.userId, userId)));

  return account ?? null;
};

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
    })
    .from(accountsTable)
    .where(and(eq(accountsTable.id, accountId), eq(accountsTable.userId, userId)));

  return accountSummary ?? null;
};
