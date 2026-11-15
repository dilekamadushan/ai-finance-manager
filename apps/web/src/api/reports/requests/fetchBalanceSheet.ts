import type { BalanceSheet } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { REPORTS_PATH } from "../constants.ts";
import { buildReportQuery } from "./buildReportQuery.ts";

export const fetchBalanceSheet = (asOf?: string) =>
  requestJson<BalanceSheet>(`${REPORTS_PATH}/balance-sheet${buildReportQuery({ asOf })}`);
