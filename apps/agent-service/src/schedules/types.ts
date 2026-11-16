import type { Logger } from "@spiich/logger";
import type { AnomaliesRuntime, AnomalyDetectionRunner } from "../agents/anomalies/types.ts";
import type { AnomalyDetectionSettings, Config } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

export type DailyScheduleOptions = {
  runner: AnomalyDetectionRunner;
  dbClient: DbClient;
  settings: AnomalyDetectionSettings;
  logger: Logger;
};

export type DailySchedule = { stop: () => void };

export type ScheduleState = { timer: NodeJS.Timeout | null };

export type SchedulesOptions = { config: Config; dbClient: DbClient; anomaliesRuntime: AnomaliesRuntime };
