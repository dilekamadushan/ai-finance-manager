import { getTodayIsoDate } from "@spiich/shared";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { buildExchangeRateResponse } from "../mappers/exchangeRateMapper.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { findExchangeRate } from "../repositories/exchangeRatesRepository.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import { assertEntryCurrency, assertRateFound } from "../validators/entryValidator.ts";
import { BASE_CURRENCY_RATE } from "./constants.ts";
import type { LatestExchangeRateOptions } from "./types.ts";

/** The stored rate an entry in this currency on this date would be saved with, for the form to show. */
export const getLatestExchangeRate = async ({ dbClient, logger, userId, query }: LatestExchangeRateOptions) => {
  const onDate = query.date ?? getTodayIsoDate();
  const databaseQuery = { dbClient, logger, operation: "getLatestExchangeRate" };

  const [baseCurrency, currency] = await runDatabaseQuery(databaseQuery, (databaseExecutor) =>
    Promise.all([findUserBaseCurrency(databaseExecutor, userId), findCurrencyByCode(databaseExecutor, query.currency)])
  );

  const entryCurrency = assertEntryCurrency({ base: baseCurrency, currency, exchangeRate: BASE_CURRENCY_RATE });

  if (entryCurrency.currency.id === entryCurrency.base.id) {
    return buildExchangeRateResponse({
      ...entryCurrency,
      storedRate: { rate: BASE_CURRENCY_RATE, effectiveDate: onDate },
    });
  }

  const storedRate = await runDatabaseQuery(databaseQuery, (databaseExecutor) =>
    findExchangeRate(databaseExecutor, {
      fromCurrencyId: entryCurrency.currency.id,
      toCurrencyId: entryCurrency.base.id,
      onDate,
    })
  );

  const foundRate = assertRateFound(storedRate, { currencyCode: entryCurrency.currency.code, onDate });

  return buildExchangeRateResponse({ ...entryCurrency, storedRate: foundRate });
};
