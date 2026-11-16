import { queryOptions } from "@tanstack/react-query";
import type { AnomalyStatusFilter } from "@spiich/shared";
import { CHECK_POLL_INTERVAL_MS } from "./constants.ts";
import { fetchAnomalies } from "./requests/fetchAnomalies.ts";
import { fetchAnomalyCheckStatus } from "./requests/fetchAnomalyCheckStatus.ts";

/** Keys and fetchers for alerts; the check status asks again every few seconds while a check is running. */
export const anomalyQueries = {
  all: () => ["anomalies"] as const,
  list: (status: AnomalyStatusFilter) =>
    queryOptions({
      queryKey: [...anomalyQueries.all(), "list", status] as const,
      queryFn: () => fetchAnomalies(status),
    }),
  checkStatus: () =>
    queryOptions({
      queryKey: [...anomalyQueries.all(), "check-status"] as const,
      queryFn: fetchAnomalyCheckStatus,
      refetchInterval: (query) => (query.state.data?.running ? CHECK_POLL_INTERVAL_MS : false),
    }),
};
