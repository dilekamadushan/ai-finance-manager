import { runDueRecurringTransactions } from "../services/recurringTransactionRunsService.ts";
import { getTodayIsoDate } from "@spiich/shared";
import type { RecurringSchedule, RecurringScheduleOptions, ScheduleState } from "./types.ts";

const runAndScheduleNext = (options: RecurringScheduleOptions, schedule: ScheduleState) => {
  const { dbClient, logger, settings } = options;

  // Background work: a failed run is logged, and the next one is still scheduled.
  runDueRecurringTransactions({ dbClient, logger, today: getTodayIsoDate() }).catch((error: unknown) =>
    logger.error({ err: error }, "recurring transactions run failed")
  );

  schedule.timer = setTimeout(() => runAndScheduleNext(options, schedule), settings.intervalMs);

  // A waiting timer must not keep the process alive on shutdown.
  schedule.timer.unref();
};

/** Creates the drafts of due recurring transactions now, and then every interval. */
export const scheduleRecurringTransactionRuns = (options: RecurringScheduleOptions): RecurringSchedule => {
  const schedule: ScheduleState = { timer: null };

  runAndScheduleNext(options, schedule);
  options.logger.info({ intervalMs: options.settings.intervalMs }, "recurring transactions scheduled");

  return {
    stop: () => {
      if (schedule.timer) clearTimeout(schedule.timer);
    },
  };
};
