import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ANOMALY_DETECTION_RETRY_WHILE_RUNNING_MS } from "../../../../src/agents/anomalies/constants.ts";
import { createAnomalyDetectionAfterPosting } from "../../../../src/agents/anomalies/detection/createAnomalyDetectionAfterPosting.ts";
import type { AnomalyDetectionRunner } from "../../../../src/agents/anomalies/types.ts";
import { createCapturingLogger } from "../../../helpers/createCapturingLogger.ts";

const DELAY_MS = 1000;
const FIRST_USER = { userId: "user-1", correlationId: "corr-1" };
const SECOND_USER = { userId: "user-2", correlationId: "corr-2" };

/** A runner whose startDetection answers with the statuses given, in order (the last one repeats). */
const createRunner = (...statuses: ("started" | "running")[]) => {
  const startDetection = vi.fn();

  statuses.forEach((status) => startDetection.mockResolvedValueOnce({ status, finished: Promise.resolve() }));
  startDetection.mockResolvedValue({ status: statuses.at(-1), finished: Promise.resolve() });

  return { runner: { startDetection, readStatus: vi.fn() } as unknown as AnomalyDetectionRunner, startDetection };
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("createAnomalyDetectionAfterPosting", () => {
  it("runs one check for several posts, once the user has stopped posting for the delay", async () => {
    const { runner, startDetection } = createRunner("started");
    const { logger } = createCapturingLogger();
    const afterPosting = createAnomalyDetectionAfterPosting({ runner, delayMs: DELAY_MS, logger });

    afterPosting.scheduleDetection(FIRST_USER);
    await vi.advanceTimersByTimeAsync(DELAY_MS / 2);
    afterPosting.scheduleDetection(FIRST_USER);
    await vi.advanceTimersByTimeAsync(DELAY_MS / 2);

    expect(startDetection).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(DELAY_MS / 2);

    expect(startDetection).toHaveBeenCalledTimes(1);
    expect(startDetection).toHaveBeenCalledWith(FIRST_USER, "posted");
  });

  it("waits for each user on their own", async () => {
    const { runner, startDetection } = createRunner("started");
    const { logger } = createCapturingLogger();
    const afterPosting = createAnomalyDetectionAfterPosting({ runner, delayMs: DELAY_MS, logger });

    afterPosting.scheduleDetection(FIRST_USER);
    afterPosting.scheduleDetection(SECOND_USER);
    await vi.advanceTimersByTimeAsync(DELAY_MS);

    expect(startDetection.mock.calls.map(([identity]) => identity.userId)).toEqual(["user-1", "user-2"]);
  });

  it("tries again when a check was already running, so the new posts are still checked", async () => {
    const { runner, startDetection } = createRunner("running", "started");
    const { logger } = createCapturingLogger();
    const afterPosting = createAnomalyDetectionAfterPosting({ runner, delayMs: DELAY_MS, logger });

    afterPosting.scheduleDetection(FIRST_USER);
    await vi.advanceTimersByTimeAsync(DELAY_MS);
    await vi.advanceTimersByTimeAsync(ANOMALY_DETECTION_RETRY_WHILE_RUNNING_MS);

    expect(startDetection).toHaveBeenCalledTimes(2);
  });

  it("with no delay, checks at once, and waits a few seconds rather than spinning while a check is running", async () => {
    const { runner, startDetection } = createRunner("running", "started");
    const { logger } = createCapturingLogger();
    const afterPosting = createAnomalyDetectionAfterPosting({ runner, delayMs: 0, logger });

    afterPosting.scheduleDetection(FIRST_USER);
    await vi.advanceTimersByTimeAsync(0);

    expect(startDetection).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(ANOMALY_DETECTION_RETRY_WHILE_RUNNING_MS - 1);

    expect(startDetection).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);

    expect(startDetection).toHaveBeenCalledTimes(2);
  });

  it("logs a check that can't start, once", async () => {
    const startDetection = vi.fn().mockRejectedValue(new Error("agent database unreachable"));
    const runner = { startDetection, readStatus: vi.fn() } as unknown as AnomalyDetectionRunner;
    const { logger, lines } = createCapturingLogger();
    const afterPosting = createAnomalyDetectionAfterPosting({ runner, delayMs: DELAY_MS, logger });

    afterPosting.scheduleDetection(FIRST_USER);
    await vi.advanceTimersByTimeAsync(DELAY_MS);

    expect(lines.filter((line) => line.level === 50)).toEqual([
      expect.objectContaining({ userId: "user-1", msg: "anomaly detection after posting could not start" }),
    ]);
  });

  it("starts nothing once stopped", async () => {
    const { runner, startDetection } = createRunner("started");
    const { logger } = createCapturingLogger();
    const afterPosting = createAnomalyDetectionAfterPosting({ runner, delayMs: DELAY_MS, logger });

    afterPosting.scheduleDetection(FIRST_USER);
    afterPosting.stop();
    await vi.advanceTimersByTimeAsync(DELAY_MS);

    expect(startDetection).not.toHaveBeenCalled();
  });
});
