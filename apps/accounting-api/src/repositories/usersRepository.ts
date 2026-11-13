import { eq } from "drizzle-orm";
import { currenciesTable, usersTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { CurrencyRef } from "./types.ts";

export const findUserBaseCurrency = async (
  databaseExecutor: DatabaseExecutor,
  userId: string
): Promise<CurrencyRef | null> => {
  const [currency] = await databaseExecutor
    .select({ id: currenciesTable.id, code: currenciesTable.code })
    .from(usersTable)
    .innerJoin(currenciesTable, eq(usersTable.baseCurrencyId, currenciesTable.id))
    .where(eq(usersTable.id, userId));

  return currency ?? null;
};
