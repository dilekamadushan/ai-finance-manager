import { randomUUID } from "node:crypto";
import { ChangeListener, createPool } from "@spiich/db";
import { pino } from "pino";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDrizzleClient } from "../../../src/db/createDrizzleClient.ts";
import { ANOMALY_CHANGES_CHANNEL } from "../../../src/repositories/constants.ts";
import { dismissAnomaly, finishAnomalyDetectionRun, listAnomalies } from "../../../src/services/anomaliesService.ts";
import {
  markAnomalyDetectionRunFailed,
  startAnomalyDetectionRun,
} from "../../../src/services/anomalyDetectionRunsService.ts";
import { TEST_DATABASE_URL } from "../../helpers/constants.ts";
import { buildConfirmedAnomaly } from "./helpers/buildConfirmedAnomaly.ts";

// A real listener on agent_test, the way the alerts event stream uses it: each test counts the notices for its own
// new user. Notices all look alike, so after reaching a count the test checks no extra one was still coming.
const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "anomaly-events-tests" });
const dbClient = createDrizzleClient(pool);
const anomalyChanges = new ChangeListener({
  connectionString: TEST_DATABASE_URL,
  applicationName: "anomaly-events-tests",
  channel: ANOMALY_CHANGES_CHANNEL,
  logger: pino({ level: "silent" }),
});
const PERIOD = { from: "2026-10-18", to: "2026-11-16" };
const COUNTS = { proposedCount: 1, verifiedCount: 1, confirmedCount: 1 };
const SETTLE_MS = 300;

/** Counts the notices one user gets from now on. */
const countNoticesFor = (userId: string) => {
  const notices = { count: 0 };

  anomalyChanges.subscribe(userId, () => notices.count++);

  return notices;
};

const assertNoticeCount = async (notices: { count: number }, count: number) => {
  await expect.poll(() => notices.count).toBe(count);
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));

  expect(notices.count).toBe(count);
};

const startRun = (userId: string) =>
  startAnomalyDetectionRun({
    dbClient,
    userId,
    trigger: "manual",
    period: PERIOD,
    runDate: PERIOD.to,
    staleBefore: new Date(0),
  });

beforeAll(async () => {
  await anomalyChanges.start();
});

afterAll(async () => {
  await Promise.all([anomalyChanges.close(), pool.end()]);
});

describe("anomaly change notices", () => {
  it("tells the user when a run starts and when it finishes with its alerts saved", async () => {
    const userId = randomUUID();
    const notices = countNoticesFor(userId);
    const run = await startRun(userId);

    await assertNoticeCount(notices, 1);

    await finishAnomalyDetectionRun({
      dbClient,
      userId,
      runId: run!.id,
      counts: COUNTS,
      confirmedAnomalies: [buildConfirmedAnomaly({})],
    });

    await assertNoticeCount(notices, 2);
  });

  it("sends nothing when a run can't start because one is already running", async () => {
    const userId = randomUUID();
    const notices = countNoticesFor(userId);

    await startRun(userId);

    expect(await startRun(userId)).toBeNull();

    await assertNoticeCount(notices, 1);
  });

  it("tells the user when a run fails", async () => {
    const userId = randomUUID();
    const notices = countNoticesFor(userId);
    const run = await startRun(userId);

    await markAnomalyDetectionRunFailed({ dbClient, userId, runId: run!.id, failure: "Your records couldn't be read" });

    await assertNoticeCount(notices, 2);
  });

  it("tells the user when an alert is dismissed, and nothing for an alert that isn't theirs", async () => {
    const userId = randomUUID();
    const notices = countNoticesFor(userId);
    const run = await startRun(userId);

    await finishAnomalyDetectionRun({
      dbClient,
      userId,
      runId: run!.id,
      counts: COUNTS,
      confirmedAnomalies: [buildConfirmedAnomaly({})],
    });

    await assertNoticeCount(notices, 2);

    const { items } = await listAnomalies({ dbClient, userId, statusFilter: "open" });

    await expect(
      dismissAnomaly({ dbClient, userId: randomUUID(), anomalyId: items[0]!.id, note: null })
    ).rejects.toThrow();

    await dismissAnomaly({ dbClient, userId, anomalyId: items[0]!.id, note: null });

    await assertNoticeCount(notices, 3);
  });

  it("sends nothing to another user", async () => {
    const userId = randomUUID();
    const notices = countNoticesFor(userId);

    await startRun(randomUUID());
    await startRun(userId);

    await assertNoticeCount(notices, 1);
  });
});
