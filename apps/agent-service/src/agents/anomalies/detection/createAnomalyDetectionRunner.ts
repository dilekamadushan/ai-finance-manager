import { runWithCorrelationId } from "@spiich/logger";
import {
  markAnomalyDetectionRunFailed,
  readAnomalyDetectionStatus,
  startAnomalyDetectionRun,
} from "../../../services/anomalyDetectionRunsService.ts";
import { getTodayIsoDate } from "../../shared/getTodayIsoDate.ts";
import type {
  AnomalyDetectionRunner,
  AnomalyDetectionRunnerOptions,
  AnomalyDetectionIdentity,
  StartedRun,
} from "../types.ts";
import { buildAnomalyDetectionPeriod } from "./buildAnomalyDetectionPeriod.ts";
import { readAnomalyDetectionFailure } from "./readAnomalyDetectionFailure.ts";
import { runAnomalyDetection } from "./runAnomalyDetection.ts";

/** A run past the time limit can't still be going: its process died. */
const getStaleBefore = (options: AnomalyDetectionRunnerOptions) =>
  new Date(Date.now() - options.config.anomalyDetection.limits.timeoutMs);

/** A run goes on in the background; a failure is logged once here and kept on the run row for the app to show. */
const runAnomalyDetectionInBackground = async (
  options: AnomalyDetectionRunnerOptions,
  identity: AnomalyDetectionIdentity,
  run: StartedRun
) => {
  const logger = options.logger.child({ userId: identity.userId, runId: run.id });

  try {
    await runAnomalyDetection({
      agents: options.agents,
      dbClient: options.dbClient,
      memory: options.memory,
      run,
      identity,
      config: options.config,
      logger,
    });
  } catch (error) {
    logger.error({ err: error }, "anomaly detection failed");

    await markAnomalyDetectionRunFailed({
      dbClient: options.dbClient,
      userId: identity.userId,
      runId: run.id,
      failure: readAnomalyDetectionFailure(error),
    });
  }
};

/** Starts checks ("Check now" or the schedule); the runs table allows one running check per user at a time. */
export const createAnomalyDetectionRunner = (options: AnomalyDetectionRunnerOptions): AnomalyDetectionRunner => ({
  readStatus: (userId) =>
    readAnomalyDetectionStatus({ dbClient: options.dbClient, userId, staleBefore: getStaleBefore(options) }),
  startDetection: async (identity, trigger) => {
    const today = getTodayIsoDate();
    const period = buildAnomalyDetectionPeriod(today);
    const startedRun = await startAnomalyDetectionRun({
      dbClient: options.dbClient,
      userId: identity.userId,
      trigger,
      period,
      runDate: today,
      staleBefore: getStaleBefore(options),
    });

    if (!startedRun) return { status: "running", finished: Promise.resolve() };

    const run = { id: startedRun.id, period, today };
    const finished = runWithCorrelationId(identity.correlationId, () =>
      runAnomalyDetectionInBackground(options, identity, run)
    );

    return { status: "started", finished };
  },
});
