import type { TrialBalance } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { REPORTS_PATH } from "../constants.ts";
import { buildReportQuery } from "./buildReportQuery.ts";

export const fetchTrialBalance = (asOf?: string) =>
  requestJson<TrialBalance>(`${REPORTS_PATH}/trial-balance${buildReportQuery({ asOf })}`);
