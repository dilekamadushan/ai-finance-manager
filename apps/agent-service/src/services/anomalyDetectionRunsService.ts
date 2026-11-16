import type { AnomalyDetectionStatus } from "@spiich/shared";
import { ANOMALY_DETECTION_FAILURES } from "./constants.ts";
import { sendAnomaliesChange } from "../repositories/changesRepository.ts";
import {
  findFinishedRunOn,
  findLatestRun,
  insertAnomalyDetectionRun,
  markRunFailed,
  markStaleRunsFailed,
} from "../repositories/anomalyDetectionRunsRepository.ts";
import type {
  AnomalyDetectionStatusOptions,
  FailAnomalyDetectionRunOptions,
  FinishedAnomalyDetectionOptions,
  StartAnomalyDetectionRunOptions,
} from "./types.ts";

/** Starts a run, or null when one is running or today's scheduled one exists; stale runs are failed first. */
export const startAnomalyDetectionRun = async ({
  dbClient,
  userId,
  trigger,
  period,
  runDate,
  staleBefore,
}: StartAnomalyDetectionRunOptions) =>
  dbClient.transaction(async (transaction) => {
    await markStaleRunsFailed(transaction, {
      userId,
      startedBefore: staleBefore,
      failure: ANOMALY_DETECTION_FAILURES.stopped,
    });

    const startedRun = await insertAnomalyDetectionRun(transaction, {
      userId,
      trigger,
      runDate,
      periodFrom: period.from,
      periodTo: period.to,
    });

    if (startedRun) await sendAnomaliesChange(transaction, userId);

    return startedRun;
  });

export const markAnomalyDetectionRunFailed = async ({
  dbClient,
  userId,
  runId,
  failure,
}: FailAnomalyDetectionRunOptions) => {
  await markRunFailed(dbClient, { runId, failure });
  await sendAnomaliesChange(dbClient, userId);
};

/** From the latest run: running (unless past the time limit, so it died) or failed. */
export const readAnomalyDetectionStatus = async ({
  dbClient,
  userId,
  staleBefore,
}: AnomalyDetectionStatusOptions): Promise<AnomalyDetectionStatus> => {
  const latestRun = await findLatestRun(dbClient, userId);
  const isStale = latestRun?.status === "running" && latestRun.startedAt < staleBefore;

  return {
    running: latestRun?.status === "running" && !isStale,
    lastCheckFailed: latestRun?.status === "failed" || isStale,
  };
};

export const hasFinishedAnomalyDetectionOn = async ({ dbClient, userId, runDate }: FinishedAnomalyDetectionOptions) => {
  const finishedRun = await findFinishedRunOn(dbClient, { userId, runDate });

  return finishedRun !== null;
};
