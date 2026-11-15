import type { AccountLedger } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { ACCOUNTS_PATH } from "../constants.ts";
import type { AccountLedgerParams } from "../types.ts";
import { buildReportQuery } from "./buildReportQuery.ts";

export const fetchAccountLedger = ({ accountId, ...params }: AccountLedgerParams) =>
  requestJson<AccountLedger>(`${ACCOUNTS_PATH}/${accountId}/ledger${buildReportQuery(params)}`);
