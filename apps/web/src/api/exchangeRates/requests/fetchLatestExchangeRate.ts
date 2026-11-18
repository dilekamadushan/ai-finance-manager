import type { ExchangeRate } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { EXCHANGE_RATES_PATH } from "../constants.ts";
import type { ExchangeRateParams } from "../types.ts";

export const fetchLatestExchangeRate = ({ currency, date }: ExchangeRateParams) =>
  requestJson<ExchangeRate>(`${EXCHANGE_RATES_PATH}/latest?${new URLSearchParams({ currency, date }).toString()}`);
