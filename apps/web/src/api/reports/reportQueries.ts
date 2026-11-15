import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { fetchAccountLedger } from "./requests/fetchAccountLedger.ts";
import { fetchBalanceSheet } from "./requests/fetchBalanceSheet.ts";
import { fetchIncomeStatement } from "./requests/fetchIncomeStatement.ts";
import { fetchTrialBalance } from "./requests/fetchTrialBalance.ts";
import type { AccountLedgerParams, ReportPeriod } from "./types.ts";

/** Keys and fetchers for the reports; they refetch whenever the Reports page opens, so posted entries show. */
export const reportQueries = {
  all: () => ["reports"] as const,
  trialBalance: (asOf?: string) =>
    queryOptions({
      queryKey: [...reportQueries.all(), "trial-balance", asOf ?? null] as const,
      queryFn: () => fetchTrialBalance(asOf),
    }),
  incomeStatement: (period: ReportPeriod) =>
    queryOptions({
      queryKey: [...reportQueries.all(), "income-statement", period] as const,
      queryFn: () => fetchIncomeStatement(period),
    }),
  balanceSheet: (asOf?: string) =>
    queryOptions({
      queryKey: [...reportQueries.all(), "balance-sheet", asOf ?? null] as const,
      queryFn: () => fetchBalanceSheet(asOf),
    }),
  accountLedger: (params: AccountLedgerParams) =>
    queryOptions({
      queryKey: [...reportQueries.all(), "ledger", params] as const,
      queryFn: () => fetchAccountLedger(params),
      placeholderData: keepPreviousData,
    }),
};
