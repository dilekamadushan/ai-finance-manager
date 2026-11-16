import type { Logger } from "@spiich/logger";
import type { AnomaliesRuntime, AnomalyCheckRunner } from "../agents/anomalies/types.ts";
import type { AnomalyCheckSettings, Config } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

export type DailyScheduleOptions = {
  runner: AnomalyCheckRunner;
  dbClient: DbClient;
  settings: AnomalyCheckSettings;
  logger: Logger;
};

export type DailySchedule = { stop: () => void };

export type ScheduleState = { timer: NodeJS.Timeout | null };

export type SchedulesOptions = { config: Config; dbClient: DbClient; anomaliesRuntime: AnomaliesRuntime };
