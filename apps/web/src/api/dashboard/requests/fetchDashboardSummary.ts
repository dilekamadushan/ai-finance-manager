import type { DashboardSummary } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { DASHBOARD_PATH } from "../constants.ts";

export const fetchDashboardSummary = () => requestJson<DashboardSummary>(`${DASHBOARD_PATH}/summary`);
