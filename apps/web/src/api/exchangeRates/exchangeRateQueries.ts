import { queryOptions } from "@tanstack/react-query";
import { EXCHANGE_RATE_STALE_TIME_MS } from "./constants.ts";
import { fetchLatestExchangeRate } from "./requests/fetchLatestExchangeRate.ts";
import type { ExchangeRateParams } from "./types.ts";

export const exchangeRateQueries = {
  all: () => ["exchange-rates"] as const,
  latest: (params: ExchangeRateParams) =>
    queryOptions({
      queryKey: [...exchangeRateQueries.all(), "latest", params] as const,
      queryFn: () => fetchLatestExchangeRate(params),
      staleTime: EXCHANGE_RATE_STALE_TIME_MS,
    }),
};
