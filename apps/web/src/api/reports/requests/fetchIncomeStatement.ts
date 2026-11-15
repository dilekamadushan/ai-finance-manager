import type { IncomeStatement } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { REPORTS_PATH } from "../constants.ts";
import type { ReportPeriod } from "../types.ts";
import { buildReportQuery } from "./buildReportQuery.ts";

export const fetchIncomeStatement = (period: ReportPeriod) =>
  requestJson<IncomeStatement>(`${REPORTS_PATH}/income-statement${buildReportQuery(period)}`);
