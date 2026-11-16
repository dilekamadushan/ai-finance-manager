import { and, desc, eq, lt, sql } from "drizzle-orm";
import { anomalyDetectionRunsTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { NewAnomalyDetectionRunRow, RunDayRef, RunFailure, RunFinish, StaleRunsRef } from "./types.ts";

/** A run still "running" past the time limit died with its process (a restart); it is marked failed. */
export const markStaleRunsFailed = (
  databaseExecutor: DatabaseExecutor,
  { userId, startedBefore, failure }: StaleRunsRef
) =>
  databaseExecutor
    .update(anomalyDetectionRunsTable)
    .set({ status: "failed", failure, finishedAt: sql`now()` })
    .where(
      and(
        eq(anomalyDetectionRunsTable.userId, userId),
        eq(anomalyDetectionRunsTable.status, "running"),
        lt(anomalyDetectionRunsTable.startedAt, startedBefore)
      )
    );

/** Null when the unique indexes refuse it: a check is already running, or today's scheduled one already exists. */
export const insertAnomalyDetectionRun = async (
  databaseExecutor: DatabaseExecutor,
  newRun: NewAnomalyDetectionRunRow
) => {
  const [insertedRun] = await databaseExecutor
    .insert(anomalyDetectionRunsTable)
    .values(newRun)
    .onConflictDoNothing()
    .returning({ id: anomalyDetectionRunsTable.id });

  return insertedRun ?? null;
};

export const markRunFinished = (databaseExecutor: DatabaseExecutor, { runId, counts }: RunFinish) =>
  databaseExecutor
    .update(anomalyDetectionRunsTable)
    .set({ status: "finished", ...counts, finishedAt: sql`now()` })
    .where(eq(anomalyDetectionRunsTable.id, runId));

export const markRunFailed = (databaseExecutor: DatabaseExecutor, { runId, failure }: RunFailure) =>
  databaseExecutor
    .update(anomalyDetectionRunsTable)
    .set({ status: "failed", failure, finishedAt: sql`now()` })
    .where(eq(anomalyDetectionRunsTable.id, runId));

export const findLatestRun = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  const [latestRun] = await databaseExecutor
    .select({ status: anomalyDetectionRunsTable.status, startedAt: anomalyDetectionRunsTable.startedAt })
    .from(anomalyDetectionRunsTable)
    .where(eq(anomalyDetectionRunsTable.userId, userId))
    .orderBy(desc(anomalyDetectionRunsTable.startedAt))
    .limit(1);

  return latestRun ?? null;
};

export const findLatestFinishedRun = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  const [latestFinishedRun] = await databaseExecutor
    .select({ finishedAt: anomalyDetectionRunsTable.finishedAt })
    .from(anomalyDetectionRunsTable)
    .where(and(eq(anomalyDetectionRunsTable.userId, userId), eq(anomalyDetectionRunsTable.status, "finished")))
    .orderBy(desc(anomalyDetectionRunsTable.finishedAt))
    .limit(1);

  return latestFinishedRun ?? null;
};

export const findFinishedRunOn = async (databaseExecutor: DatabaseExecutor, { userId, runDate }: RunDayRef) => {
  const [finishedRun] = await databaseExecutor
    .select({ id: anomalyDetectionRunsTable.id })
    .from(anomalyDetectionRunsTable)
    .where(
      and(
        eq(anomalyDetectionRunsTable.userId, userId),
        eq(anomalyDetectionRunsTable.status, "finished"),
        eq(anomalyDetectionRunsTable.runDate, runDate)
      )
    )
    .limit(1);

  return finishedRun ?? null;
};
