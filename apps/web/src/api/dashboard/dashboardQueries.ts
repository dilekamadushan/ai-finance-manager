import { queryOptions } from "@tanstack/react-query";
import { fetchDashboardAccounts } from "./requests/fetchDashboardAccounts.ts";
import { fetchDashboardSummary } from "./requests/fetchDashboardSummary.ts";
import { fetchDashboardTrends } from "./requests/fetchDashboardTrends.ts";

/** Each card loads on its own; they refetch when the tab is focused again, so the figures stay current. */
export const dashboardQueries = {
  all: () => ["dashboard"] as const,
  summary: () =>
    queryOptions({
      queryKey: [...dashboardQueries.all(), "summary"] as const,
      queryFn: fetchDashboardSummary,
      refetchOnWindowFocus: true,
    }),
  trends: (months: number) =>
    queryOptions({
      queryKey: [...dashboardQueries.all(), "trends", months] as const,
      queryFn: () => fetchDashboardTrends(months),
      refetchOnWindowFocus: true,
    }),
  accounts: () =>
    queryOptions({
      queryKey: [...dashboardQueries.all(), "accounts"] as const,
      queryFn: fetchDashboardAccounts,
      refetchOnWindowFocus: true,
    }),
};
