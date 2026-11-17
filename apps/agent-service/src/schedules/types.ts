import type { AccountingApiClient } from "@spiich/accounting-client";
import type { Logger } from "@spiich/logger";
import type { AnomaliesRuntime, AnomalyDetectionRunner } from "../agents/anomalies/types.ts";
import type { AnomalyDetectionSettings, Config } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

/** `accountingApi` is where the nightly job lists every user, with the service key. */
export type DailyScheduleOptions = {
  runner: AnomalyDetectionRunner;
  dbClient: DbClient;
  settings: AnomalyDetectionSettings;
  accountingApi: Config["accountingApi"];
  logger: Logger;
};

export type EveryUserCheck = {
  apiClient: AccountingApiClient;
  runner: AnomalyDetectionRunner;
  dbClient: DbClient;
  logger: Logger;
};

export type UserCheck = Omit<EveryUserCheck, "apiClient"> & { userId: string };

export type DailySchedule = { stop: () => void };

export type ScheduleState = { timer: NodeJS.Timeout | null };

export type SchedulesOptions = { config: Config; dbClient: DbClient; anomaliesRuntime: AnomaliesRuntime };
