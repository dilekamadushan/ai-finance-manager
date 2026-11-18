import { ANOMALY_DETECTION_RETRY_WHILE_RUNNING_MS } from "../constants.ts";
import type {
  AnomalyDetectionAfterPosting,
  AnomalyDetectionAfterPostingOptions,
  AnomalyDetectionAfterPostingState,
  AnomalyDetectionIdentity,
} from "../types.ts";

const startDetectionAfterPosting = async (
  state: AnomalyDetectionAfterPostingState,
  identity: AnomalyDetectionIdentity
) => {
  state.waitingChecks.delete(identity.userId);

  const { status } = await state.runner.startDetection(identity, "posted");

  // A check already running started before these posts, so this one waits again rather than being dropped.
  if (status === "running") {
    scheduleDetectionAfterPosting(state, identity, Math.max(state.delayMs, ANOMALY_DETECTION_RETRY_WHILE_RUNNING_MS));

    return;
  }

  state.logger.info({ userId: identity.userId }, "anomaly detection after posting started");
};

/** Each post restarts the user's wait, so a batch of entries posted together gets one check. */
const scheduleDetectionAfterPosting = (
  state: AnomalyDetectionAfterPostingState,
  identity: AnomalyDetectionIdentity,
  delayMs: number
) => {
  const waitingCheck = state.waitingChecks.get(identity.userId);

  if (waitingCheck) clearTimeout(waitingCheck);

  const timer = setTimeout(() => {
    // Background work: a failure is logged, and the next post schedules a check again.
    startDetectionAfterPosting(state, identity).catch((error: unknown) =>
      state.logger.error({ err: error, userId: identity.userId }, "anomaly detection after posting could not start")
    );
  }, delayMs);

  // A waiting check must not keep the process alive on shutdown.
  timer.unref();
  state.waitingChecks.set(identity.userId, timer);
};

/** Checks a user's records a moment after they post, once they've stopped posting; one wait per user. */
export const createAnomalyDetectionAfterPosting = ({
  runner,
  delayMs,
  logger,
}: AnomalyDetectionAfterPostingOptions): AnomalyDetectionAfterPosting => {
  const state: AnomalyDetectionAfterPostingState = { runner, delayMs, logger, waitingChecks: new Map() };

  return {
    scheduleDetection: (identity) => scheduleDetectionAfterPosting(state, identity, state.delayMs),
    stop: () => {
      state.waitingChecks.forEach((waitingCheck) => clearTimeout(waitingCheck));
      state.waitingChecks.clear();
    },
  };
};
