import { eq } from "drizzle-orm";
import { currenciesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { CurrencyRef } from "./types.ts";

export const findCurrencyByCode = async (
  databaseExecutor: DatabaseExecutor,
  code: string
): Promise<CurrencyRef | null> => {
  const [currency] = await databaseExecutor
    .select({ id: currenciesTable.id, code: currenciesTable.code })
    .from(currenciesTable)
    .where(eq(currenciesTable.code, code));

  return currency ?? null;
};
