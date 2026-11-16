import type { DashboardTrends } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { DASHBOARD_PATH } from "../constants.ts";

export const fetchDashboardTrends = (months: number) =>
  requestJson<DashboardTrends>(`${DASHBOARD_PATH}/trends?${new URLSearchParams({ months: String(months) })}`);
