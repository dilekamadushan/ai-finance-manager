import type { AnomalyCheckStatus } from "@spiich/shared";
import { CHECK_RUN_FAILURES } from "./constants.ts";
import {
  findFinishedRunOn,
  findLatestRun,
  insertCheckRun,
  markRunFailed,
  markStaleRunsFailed,
} from "../repositories/checkRunsRepository.ts";
import type { CheckStatusOptions, FailCheckRunOptions, FinishedRunOptions, StartCheckRunOptions } from "./types.ts";

/** Starts a run, or null when one is running or today's scheduled one exists; stale runs are failed first. */
export const startCheckRun = async ({
  dbClient,
  userId,
  trigger,
  period,
  runDate,
  staleBefore,
}: StartCheckRunOptions) =>
  dbClient.transaction(async (transaction) => {
    await markStaleRunsFailed(transaction, { userId, startedBefore: staleBefore, failure: CHECK_RUN_FAILURES.stopped });

    return insertCheckRun(transaction, { userId, trigger, runDate, periodFrom: period.from, periodTo: period.to });
  });

export const markCheckRunFailed = async ({ dbClient, runId, failure }: FailCheckRunOptions) => {
  await markRunFailed(dbClient, { runId, failure });
};

/** From the latest run: running (unless past the time limit, so it died) or failed. */
export const readCheckStatus = async ({
  dbClient,
  userId,
  staleBefore,
}: CheckStatusOptions): Promise<AnomalyCheckStatus> => {
  const latestRun = await findLatestRun(dbClient, userId);
  const isStale = latestRun?.status === "running" && latestRun.startedAt < staleBefore;

  return {
    running: latestRun?.status === "running" && !isStale,
    lastCheckFailed: latestRun?.status === "failed" || isStale,
  };
};

export const hasFinishedRunOn = async ({ dbClient, userId, runDate }: FinishedRunOptions) => {
  const finishedRun = await findFinishedRunOn(dbClient, { userId, runDate });

  return finishedRun !== null;
};
