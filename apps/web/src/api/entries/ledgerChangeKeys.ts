import { dashboardQueries } from "../dashboard/dashboardQueries.ts";
import { reportQueries } from "../reports/reportQueries.ts";
import { entryQueries } from "./entryQueries.ts";

/** Saving, posting or reversing an entry changes the lists, the reports and the dashboard. */
export const LEDGER_CHANGE_KEYS = [entryQueries.all(), reportQueries.all(), dashboardQueries.all()];
