import { queryOptions } from "@tanstack/react-query";
import type { AnomalyStatusFilter } from "@spiich/shared";
import { fetchAnomalies } from "./requests/fetchAnomalies.ts";
import { fetchAnomalyDetectionStatus } from "./requests/fetchAnomalyDetectionStatus.ts";

/** Keys and fetchers for alerts; live updates mark them stale when alerts or detection runs change. */
export const anomalyQueries = {
  all: () => ["anomalies"] as const,
  list: (status: AnomalyStatusFilter) =>
    queryOptions({
      queryKey: [...anomalyQueries.all(), "list", status] as const,
      queryFn: () => fetchAnomalies(status),
    }),
  detectionStatus: () =>
    queryOptions({
      queryKey: [...anomalyQueries.all(), "detection-status"] as const,
      queryFn: fetchAnomalyDetectionStatus,
    }),
};
