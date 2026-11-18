import { createAccountingApiClient } from "@spiich/accounting-client";
import { runAnomalyDetectionForEveryUser } from "./runAnomalyDetectionForEveryUser.ts";
import type { DailySchedule, DailyScheduleOptions, ScheduleState } from "./types.ts";

export const getMillisecondsUntilHour = (now: Date, hourUtc: number) => {
  const nextRun = new Date(now);

  nextRun.setUTCHours(hourUtc, 0, 0, 0);

  if (nextRun <= now) nextRun.setUTCDate(nextRun.getUTCDate() + 1);

  return nextRun.getTime() - now.getTime();
};

const startScheduledAnomalyDetection = ({ runner, dbClient, accountingApi, logger }: DailyScheduleOptions) => {
  const apiClient = createAccountingApiClient({
    baseUrl: accountingApi.url,
    timeoutMs: accountingApi.timeoutMs,
    logger,
    accountingApiCredentials: { apiKey: accountingApi.apiKey },
  });

  return runAnomalyDetectionForEveryUser({ apiClient, runner, dbClient, logger });
};

const scheduleNextCheck = (options: DailyScheduleOptions, schedule: ScheduleState) => {
  const delayMs = getMillisecondsUntilHour(new Date(), options.settings.hourUtc);

  schedule.timer = setTimeout(() => {
    // Background work: a failure is logged and the next day's check is still scheduled.
    startScheduledAnomalyDetection(options).catch((error: unknown) =>
      options.logger.error({ err: error }, "scheduled anomaly detection could not list the users")
    );

    scheduleNextCheck(options, schedule);
  }, delayMs);

  // A waiting timer must not keep the process alive on shutdown.
  schedule.timer.unref();
};

export const scheduleDailyAnomalyDetection = (options: DailyScheduleOptions): DailySchedule => {
  const schedule: ScheduleState = { timer: null };

  scheduleNextCheck(options, schedule);
  options.logger.info({ hourUtc: options.settings.hourUtc }, "daily anomaly detection runs scheduled");

  return {
    stop: () => {
      if (schedule.timer) clearTimeout(schedule.timer);
    },
  };
};
