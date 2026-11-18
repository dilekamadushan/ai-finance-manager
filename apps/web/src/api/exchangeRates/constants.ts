export const EXCHANGE_RATES_PATH = "/api/exchange-rates";

/** Stored rates change rarely, so one fetched for a currency and date is reused for a while. */
export const EXCHANGE_RATE_STALE_TIME_MS = 10 * 60_000;
