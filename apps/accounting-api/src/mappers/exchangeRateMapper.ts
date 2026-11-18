import type { CurrencyCode, ExchangeRate } from "@spiich/shared";
import type { ExchangeRateSource } from "./types.ts";

export const buildExchangeRateResponse = ({ currency, base, storedRate }: ExchangeRateSource): ExchangeRate => ({
  currency: currency.code as CurrencyCode,
  baseCurrency: base.code as CurrencyCode,
  rate: storedRate.rate,
  effectiveDate: storedRate.effectiveDate,
});
