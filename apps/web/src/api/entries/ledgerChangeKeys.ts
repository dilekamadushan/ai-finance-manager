import { accountQueries } from "../accounts/accountQueries.ts";
import { dashboardQueries } from "../dashboard/dashboardQueries.ts";
import { reportQueries } from "../reports/reportQueries.ts";
import { entryQueries } from "./entryQueries.ts";

/** A change to an entry or an account touches the lists, account balances, the reports and the dashboard. */
export const LEDGER_CHANGE_KEYS = [
  entryQueries.all(),
  accountQueries.all(),
  reportQueries.all(),
  dashboardQueries.all(),
];
