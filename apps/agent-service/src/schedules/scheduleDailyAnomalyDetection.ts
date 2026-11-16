import { randomUUID } from "node:crypto";
import { DEMO_AUTH_TOKEN, DEMO_USER_ID } from "@spiich/shared";
import { hasFinishedAnomalyDetectionOn } from "../services/anomalyDetectionRunsService.ts";
import { getTodayIsoDate } from "../agents/shared/getTodayIsoDate.ts";
import type { DailySchedule, DailyScheduleOptions, ScheduleState } from "./types.ts";

export const getMillisecondsUntilHour = (now: Date, hourUtc: number) => {
  const nextRun = new Date(now);

  nextRun.setUTCHours(hourUtc, 0, 0, 0);

  if (nextRun <= now) nextRun.setUTCDate(nextRun.getUTCDate() + 1);

  return nextRun.getTime() - now.getTime();
};

const startScheduledCheck = async ({ runner, dbClient, logger }: DailyScheduleOptions) => {
  const identity = { userId: DEMO_USER_ID, authorization: `Bearer ${DEMO_AUTH_TOKEN}`, correlationId: randomUUID() };
  const today = getTodayIsoDate();
  const alreadyChecked = await hasFinishedAnomalyDetectionOn({ dbClient, userId: identity.userId, runDate: today });

  if (alreadyChecked) {
    logger.info({ userId: identity.userId }, "scheduled anomaly detection skipped: already checked today");

    return;
  }

  const { status } = await runner.startDetection(identity, "scheduled");

  logger.info({ userId: identity.userId, status }, "scheduled anomaly detection");
};

const scheduleNextCheck = (options: DailyScheduleOptions, schedule: ScheduleState) => {
  const delayMs = getMillisecondsUntilHour(new Date(), options.settings.hourUtc);

  schedule.timer = setTimeout(() => {
    // Background work: a failure is logged and the next day's check is still scheduled.
    startScheduledCheck(options).catch((error: unknown) =>
      options.logger.error({ err: error }, "scheduled anomaly detection could not start")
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
