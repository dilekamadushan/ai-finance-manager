import { randomUUID } from "node:crypto";
import { createPool } from "@spiich/db";
import { afterAll, describe, expect, it } from "vitest";
import { createDrizzleClient } from "../../../src/db/createDrizzleClient.ts";
import type { ConfirmedAnomaly } from "../../../src/mappers/types.ts";
import {
  dismissAnomaly,
  listAnomalies,
  recordCheckRun,
  resolveAnomalies,
} from "../../../src/services/anomaliesService.ts";
import {
  hasFinishedRunOn,
  markCheckRunFailed,
  readCheckStatus,
  startCheckRun,
} from "../../../src/services/checkRunsService.ts";
import { TEST_DATABASE_URL } from "../../helpers/constants.ts";

// Each test works as its own new user, so the files can run in parallel on one agent_test.
const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "anomaly-storage-tests" });
const dbClient = createDrizzleClient(pool);
const PERIOD = { from: "2026-10-18", to: "2026-11-16" };
const RUN_DATE = "2026-11-16";
const NO_STALE_RUNS = new Date(0);
const COUNTS = { proposedCount: 2, verifiedCount: 2, confirmedCount: 2 };

const buildEntry = (number: number) => ({
  id: randomUUID(),
  number: `JE-${number}`,
  date: "2026-11-12",
  description: "ICA groceries",
  total: "412.5000",
});

const buildConfirmed = (overrides: Partial<ConfirmedAnomaly>): ConfirmedAnomaly => ({
  type: "unusual_amount",
  severity: "medium",
  title: "Groceries ten times the usual",
  reason: "4,125.00 against a usual 412.50.",
  figuresChecked: true,
  entry: buildEntry(1300),
  relatedEntry: null,
  ...overrides,
});

const startRun = (userId: string, trigger: "manual" | "scheduled" = "manual") =>
  startCheckRun({ dbClient, userId, trigger, period: PERIOD, runDate: RUN_DATE, staleBefore: NO_STALE_RUNS });

afterAll(async () => {
  await pool.end();
});

describe("anomaly check runs", () => {
  it("allows one running check per user, whatever started it", async () => {
    const userId = randomUUID();

    expect(await startRun(userId)).toEqual({ id: expect.any(String) });
    expect(await startRun(userId, "scheduled")).toBeNull();
    expect(await startRun(randomUUID())).toEqual({ id: expect.any(String) });
  });

  it("allows one scheduled run per user per day; Check now is never blocked by the date", async () => {
    const userId = randomUUID();
    const scheduledRun = await startRun(userId, "scheduled");

    await recordCheckRun({ dbClient, userId, runId: scheduledRun!.id, counts: COUNTS, confirmedAnomalies: [] });

    expect(await hasFinishedRunOn({ dbClient, userId, runDate: RUN_DATE })).toBe(true);
    expect(await startRun(userId, "scheduled")).toBeNull();
    expect(await startRun(userId, "manual")).toEqual({ id: expect.any(String) });
  });

  it("closes a run left running past the time limit, so it can't block checks forever", async () => {
    const userId = randomUUID();

    await startRun(userId);

    const staleBefore = new Date(Date.now() + 60_000);
    const nextRun = await startCheckRun({
      dbClient,
      userId,
      trigger: "manual",
      period: PERIOD,
      runDate: RUN_DATE,
      staleBefore,
    });

    expect(nextRun).toEqual({ id: expect.any(String) });
  });

  it("reports a failed last run, and running while one is going", async () => {
    const userId = randomUUID();
    const run = await startRun(userId);

    expect(await readCheckStatus({ dbClient, userId, staleBefore: NO_STALE_RUNS })).toEqual({
      running: true,
      lastCheckFailed: false,
    });

    await markCheckRunFailed({ dbClient, runId: run!.id, failure: "Your records couldn't be read" });

    expect(await readCheckStatus({ dbClient, userId, staleBefore: NO_STALE_RUNS })).toEqual({
      running: false,
      lastCheckFailed: true,
    });
  });
});

describe("alerts", () => {
  it("records a run's alerts against it, most serious first, and when the records were last checked", async () => {
    const userId = randomUUID();
    const run = await startRun(userId);
    const duplicate = buildConfirmed({
      type: "duplicate",
      severity: "high",
      entry: buildEntry(1225),
      relatedEntry: buildEntry(1224),
    });

    const { newAlertCount } = await recordCheckRun({
      dbClient,
      userId,
      runId: run!.id,
      counts: COUNTS,
      confirmedAnomalies: [buildConfirmed({}), duplicate],
    });
    const anomalyList = await listAnomalies({ dbClient, userId, statusFilter: "open" });

    expect(newAlertCount).toBe(2);
    expect(anomalyList.lastCheckedAt).toEqual(expect.any(String));
    expect(anomalyList.items.map((anomaly) => anomaly.severity)).toEqual(["high", "medium"]);

    expect(anomalyList.items[0]).toMatchObject({
      type: "duplicate",
      entry: { number: "JE-1225" },
      relatedEntry: { number: "JE-1224" },
    });
  });

  it("never stores an alert twice: the same entry and type, or the same pair named the other way round", async () => {
    const userId = randomUUID();
    const earlier = buildEntry(1224);
    const later = buildEntry(1225);
    const firstRun = await startRun(userId);
    const duplicate = buildConfirmed({ type: "duplicate", entry: later, relatedEntry: earlier });

    await recordCheckRun({ dbClient, userId, runId: firstRun!.id, counts: COUNTS, confirmedAnomalies: [duplicate] });

    const secondRun = await startRun(userId);
    const sameAgain = await recordCheckRun({
      dbClient,
      userId,
      runId: secondRun!.id,
      counts: COUNTS,
      confirmedAnomalies: [duplicate, { ...duplicate, entry: earlier, relatedEntry: later }],
    });

    expect(sameAgain.newAlertCount).toBe(0);
    expect((await listAnomalies({ dbClient, userId, statusFilter: "all" })).items).toHaveLength(1);
  });

  it("keeps a dismissal when the same thing is found again, and only the owner can dismiss", async () => {
    const userId = randomUUID();
    const confirmed = buildConfirmed({});
    const firstRun = await startRun(userId);

    await recordCheckRun({ dbClient, userId, runId: firstRun!.id, counts: COUNTS, confirmedAnomalies: [confirmed] });

    const [anomaly] = (await listAnomalies({ dbClient, userId, statusFilter: "open" })).items;

    await expect(
      dismissAnomaly({ dbClient, userId: randomUUID(), anomalyId: anomaly!.id, note: null })
    ).rejects.toMatchObject({ status: 404 });

    await dismissAnomaly({ dbClient, userId, anomalyId: anomaly!.id, note: "Bought for the party" });

    const secondRun = await startRun(userId);

    await recordCheckRun({ dbClient, userId, runId: secondRun!.id, counts: COUNTS, confirmedAnomalies: [confirmed] });

    expect((await listAnomalies({ dbClient, userId, statusFilter: "open" })).items).toEqual([]);

    expect((await listAnomalies({ dbClient, userId, statusFilter: "dismissed" })).items).toEqual([
      expect.objectContaining({ status: "dismissed", dismissNote: "Bought for the party" }),
    ]);
  });

  it("resolves open alerts whose entry was reversed, but keeps a dismissal as it is", async () => {
    const userId = randomUUID();
    const run = await startRun(userId);

    await recordCheckRun({
      dbClient,
      userId,
      runId: run!.id,
      counts: COUNTS,
      confirmedAnomalies: [buildConfirmed({ entry: buildEntry(1301) }), buildConfirmed({ entry: buildEntry(1302) })],
    });

    const [first, second] = (await listAnomalies({ dbClient, userId, statusFilter: "open" })).items;

    await dismissAnomaly({ dbClient, userId, anomalyId: second!.id, note: null });
    await resolveAnomalies({ dbClient, userId, anomalyIds: [first!.id, second!.id] });

    const allAnomalies = (await listAnomalies({ dbClient, userId, statusFilter: "all" })).items;

    expect(allAnomalies.map((anomaly) => [anomaly.id, anomaly.status])).toEqual(
      expect.arrayContaining([
        [first!.id, "resolved"],
        [second!.id, "dismissed"],
      ])
    );
  });
});
