import { scheduleDailyAnomalyDetection } from "./scheduleDailyAnomalyDetection.ts";
import type { DailySchedule, SchedulesOptions } from "./types.ts";

/** Every job that runs on a timer, each only when the config turns it on; today the nightly anomaly detection. */
export const startSchedules = ({ config, dbClient, anomaliesRuntime }: SchedulesOptions): DailySchedule[] => {
  if (!config.anomalyDetection.scheduled) return [];

  const anomalyDetection = scheduleDailyAnomalyDetection({
    runner: anomaliesRuntime.detectionRunner,
    dbClient,
    settings: config.anomalyDetection,
    accountingApi: config.accountingApi,
    logger: anomaliesRuntime.logger,
  });

  return [anomalyDetection];
};
