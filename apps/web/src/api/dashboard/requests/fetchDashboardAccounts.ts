import type { DashboardAccounts } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { DASHBOARD_PATH } from "../constants.ts";

export const fetchDashboardAccounts = () => requestJson<DashboardAccounts>(`${DASHBOARD_PATH}/accounts`);
