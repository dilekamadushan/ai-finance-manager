import { runWithCorrelationId } from "@spiich/logger";
import { markCheckRunFailed, readCheckStatus, startCheckRun } from "../../../services/checkRunsService.ts";
import { getTodayIsoDate } from "../../shared/getTodayIsoDate.ts";
import type { AnomalyCheckRunner, AnomalyCheckRunnerOptions, CheckIdentity, StartedRun } from "../types.ts";
import { buildCheckPeriod } from "./buildCheckPeriod.ts";
import { readCheckFailure } from "./readCheckFailure.ts";
import { runAnomalyCheck } from "./runAnomalyCheck.ts";

/** A run past the time limit can't still be going: its process died. */
const getStaleBefore = (options: AnomalyCheckRunnerOptions) =>
  new Date(Date.now() - options.config.anomalyChecks.limits.timeoutMs);

/** A run goes on in the background; a failure is logged once here and kept on the run row for the app to show. */
const runCheckInBackground = async (options: AnomalyCheckRunnerOptions, identity: CheckIdentity, run: StartedRun) => {
  const logger = options.logger.child({ userId: identity.userId, runId: run.id });

  try {
    await runAnomalyCheck({
      agents: options.agents,
      dbClient: options.dbClient,
      memory: options.memory,
      run,
      identity,
      config: options.config,
      logger,
    });
  } catch (error) {
    logger.error({ err: error }, "anomaly check failed");

    await markCheckRunFailed({ dbClient: options.dbClient, runId: run.id, failure: readCheckFailure(error) });
  }
};

/** Starts checks ("Check now" or the schedule); the runs table allows one running check per user at a time. */
export const createAnomalyCheckRunner = (options: AnomalyCheckRunnerOptions): AnomalyCheckRunner => ({
  readStatus: (userId) => readCheckStatus({ dbClient: options.dbClient, userId, staleBefore: getStaleBefore(options) }),
  startCheck: async (identity, trigger) => {
    const today = getTodayIsoDate();
    const period = buildCheckPeriod(today);
    const startedRun = await startCheckRun({
      dbClient: options.dbClient,
      userId: identity.userId,
      trigger,
      period,
      runDate: today,
      staleBefore: getStaleBefore(options),
    });

    if (!startedRun) return { status: "running", finished: Promise.resolve() };

    const run = { id: startedRun.id, period, today };
    const finished = runWithCorrelationId(identity.correlationId, () => runCheckInBackground(options, identity, run));

    return { status: "started", finished };
  },
});
