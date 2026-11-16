import { listAnomalies, resolveAnomalies } from "../../../services/anomaliesService.ts";
import type { ResolveReversedRun } from "../types.ts";

/** Open alerts whose entry was reversed since are resolved. */
export const resolveReversedAnomalies = async ({ dbClient, apiClient, userId, logger }: ResolveReversedRun) => {
  const { items: openAnomalies } = await listAnomalies({ dbClient, userId, statusFilter: "open" });
  const flaggedEntries = await Promise.all(openAnomalies.map((anomaly) => apiClient.getEntry(anomaly.entry.id)));
  const reversedAnomalyIds = openAnomalies
    .filter((_anomaly, index) => flaggedEntries[index]?.reversedById)
    .map((anomaly) => anomaly.id);

  await resolveAnomalies({ dbClient, userId, anomalyIds: reversedAnomalyIds });

  if (reversedAnomalyIds.length > 0) {
    logger.info({ resolvedCount: reversedAnomalyIds.length }, "reversed alerts resolved");
  }
};
