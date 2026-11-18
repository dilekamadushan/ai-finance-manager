import { randomUUID } from "node:crypto";
import type { AccountingApiClient } from "@spiich/accounting-client";
import { createPool } from "@spiich/db";
import { getTodayIsoDate } from "@spiich/shared";
import { afterAll, describe, expect, it } from "vitest";
import type { AnomalyDetectionIdentity, AnomalyDetectionRunner } from "../../../src/agents/anomalies/types.ts";
import { createDrizzleClient } from "../../../src/db/createDrizzleClient.ts";
import { runAnomalyDetectionForEveryUser } from "../../../src/schedules/runAnomalyDetectionForEveryUser.ts";
import { finishAnomalyDetectionRun } from "../../../src/services/anomaliesService.ts";
import { startAnomalyDetectionRun } from "../../../src/services/anomalyDetectionRunsService.ts";
import { createCapturingLogger } from "../../helpers/createCapturingLogger.ts";
import { TEST_DATABASE_URL } from "../../helpers/constants.ts";

// The nightly job over every user accounting-api lists; "already checked today" is read from agent_test.
const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "nightly-check-tests" });
const dbClient = createDrizzleClient(pool);

afterAll(async () => {
  await pool.end();
});

const buildUserList = (userIds: string[]) =>
  ({ listUsers: async () => ({ items: userIds.map((id) => ({ id })) }) }) as unknown as AccountingApiClient;

/** Records each check it starts; a user in `failingUserIds` can't be checked; each check takes a moment to finish. */
const createRecordingRunner = (failingUserIds: string[] = []) => {
  const events: string[] = [];
  const runner = {
    readStatus: async () => ({ running: false, lastCheckFailed: false }),
    startDetection: async ({ userId }: AnomalyDetectionIdentity) => {
      if (failingUserIds.includes(userId)) throw new Error("accounting-api unreachable");

      events.push(`start ${userId}`);

      const finished = new Promise<void>((resolve) => setTimeout(resolve, 20)).then(() => {
        events.push(`end ${userId}`);
      });

      return { status: "started" as const, finished };
    },
  } as AnomalyDetectionRunner;

  return { runner, events };
};

const recordAnomalyDetectionToday = async (userId: string) => {
  const run = await startAnomalyDetectionRun({
    dbClient,
    userId,
    trigger: "scheduled",
    period: { from: getTodayIsoDate(), to: getTodayIsoDate() },
    runDate: getTodayIsoDate(),
    staleBefore: new Date(0),
  });

  await finishAnomalyDetectionRun({
    dbClient,
    userId,
    runId: run!.id,
    counts: { proposedCount: 0, verifiedCount: 0, confirmedCount: 0 },
    confirmedAnomalies: [],
  });
};

describe("runAnomalyDetectionForEveryUser", () => {
  it("checks every user, one after another, each to the end before the next starts", async () => {
    const [firstUser, secondUser] = [randomUUID(), randomUUID()];
    const { runner, events } = createRecordingRunner();
    const { logger } = createCapturingLogger();

    await runAnomalyDetectionForEveryUser({
      apiClient: buildUserList([firstUser, secondUser]),
      runner,
      dbClient,
      logger,
    });

    expect(events).toEqual([`start ${firstUser}`, `end ${firstUser}`, `start ${secondUser}`, `end ${secondUser}`]);
  });

  it("skips a user already checked today", async () => {
    const [checkedUser, newUser] = [randomUUID(), randomUUID()];
    const { runner, events } = createRecordingRunner();
    const { logger } = createCapturingLogger();

    await recordAnomalyDetectionToday(checkedUser);

    await runAnomalyDetectionForEveryUser({
      apiClient: buildUserList([checkedUser, newUser]),
      runner,
      dbClient,
      logger,
    });

    expect(events).toEqual([`start ${newUser}`, `end ${newUser}`]);
  });

  it("logs a user that can't be checked once, and still checks the users after them", async () => {
    const [failingUser, nextUser] = [randomUUID(), randomUUID()];
    const { runner, events } = createRecordingRunner([failingUser]);
    const { logger, lines } = createCapturingLogger();

    await runAnomalyDetectionForEveryUser({
      apiClient: buildUserList([failingUser, nextUser]),
      runner,
      dbClient,
      logger,
    });

    expect(events).toEqual([`start ${nextUser}`, `end ${nextUser}`]);

    expect(lines.filter((line) => line.level === 50)).toEqual([
      expect.objectContaining({ userId: failingUser, msg: "scheduled anomaly detection could not run" }),
    ]);
  });
});
