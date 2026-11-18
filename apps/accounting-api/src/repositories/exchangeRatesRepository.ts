import { and, desc, eq, lte } from "drizzle-orm";
import { exchangeRatesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { ExchangeRateLookup } from "./types.ts";

export const findExchangeRate = async (
  databaseExecutor: DatabaseExecutor,
  { fromCurrencyId, toCurrencyId, onDate }: ExchangeRateLookup
) => {
  const [exchangeRate] = await databaseExecutor
    .select({ rate: exchangeRatesTable.rate, effectiveDate: exchangeRatesTable.effectiveDate })
    .from(exchangeRatesTable)
    .where(
      and(
        eq(exchangeRatesTable.fromCurrencyId, fromCurrencyId),
        eq(exchangeRatesTable.toCurrencyId, toCurrencyId),
        lte(exchangeRatesTable.effectiveDate, onDate)
      )
    )
    .orderBy(desc(exchangeRatesTable.effectiveDate))
    .limit(1);

  return exchangeRate ?? null;
};
