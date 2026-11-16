import { scheduleDailyAnomalyChecks } from "./scheduleDailyAnomalyChecks.ts";
import type { DailySchedule, SchedulesOptions } from "./types.ts";

/** Every job that runs on a timer, each only when the config turns it on; today the nightly anomaly check. */
export const startSchedules = ({ config, dbClient, anomaliesRuntime }: SchedulesOptions): DailySchedule[] => {
  if (!config.anomalyChecks.scheduled) return [];

  const anomalyChecks = scheduleDailyAnomalyChecks({
    runner: anomaliesRuntime.checkRunner,
    dbClient,
    settings: config.anomalyChecks,
    logger: anomaliesRuntime.logger,
  });

  return [anomalyChecks];
};
