import { and, desc, eq, lt, sql } from "drizzle-orm";
import { anomalyCheckRunsTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { NewCheckRunRow, RunDayRef, RunFailure, RunFinish, StaleRunsRef } from "./types.ts";

/** A run still "running" past the time limit died with its process (a restart); it is marked failed. */
export const markStaleRunsFailed = (
  databaseExecutor: DatabaseExecutor,
  { userId, startedBefore, failure }: StaleRunsRef
) =>
  databaseExecutor
    .update(anomalyCheckRunsTable)
    .set({ status: "failed", failure, finishedAt: sql`now()` })
    .where(
      and(
        eq(anomalyCheckRunsTable.userId, userId),
        eq(anomalyCheckRunsTable.status, "running"),
        lt(anomalyCheckRunsTable.startedAt, startedBefore)
      )
    );

/** Null when the unique indexes refuse it: a check is already running, or today's scheduled one already exists. */
export const insertCheckRun = async (databaseExecutor: DatabaseExecutor, newRun: NewCheckRunRow) => {
  const [insertedRun] = await databaseExecutor
    .insert(anomalyCheckRunsTable)
    .values(newRun)
    .onConflictDoNothing()
    .returning({ id: anomalyCheckRunsTable.id });

  return insertedRun ?? null;
};

export const markRunFinished = (databaseExecutor: DatabaseExecutor, { runId, counts }: RunFinish) =>
  databaseExecutor
    .update(anomalyCheckRunsTable)
    .set({ status: "finished", ...counts, finishedAt: sql`now()` })
    .where(eq(anomalyCheckRunsTable.id, runId));

export const markRunFailed = (databaseExecutor: DatabaseExecutor, { runId, failure }: RunFailure) =>
  databaseExecutor
    .update(anomalyCheckRunsTable)
    .set({ status: "failed", failure, finishedAt: sql`now()` })
    .where(eq(anomalyCheckRunsTable.id, runId));

export const findLatestRun = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  const [latestRun] = await databaseExecutor
    .select({ status: anomalyCheckRunsTable.status, startedAt: anomalyCheckRunsTable.startedAt })
    .from(anomalyCheckRunsTable)
    .where(eq(anomalyCheckRunsTable.userId, userId))
    .orderBy(desc(anomalyCheckRunsTable.startedAt))
    .limit(1);

  return latestRun ?? null;
};

export const findLatestFinishedRun = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  const [latestFinishedRun] = await databaseExecutor
    .select({ finishedAt: anomalyCheckRunsTable.finishedAt })
    .from(anomalyCheckRunsTable)
    .where(and(eq(anomalyCheckRunsTable.userId, userId), eq(anomalyCheckRunsTable.status, "finished")))
    .orderBy(desc(anomalyCheckRunsTable.finishedAt))
    .limit(1);

  return latestFinishedRun ?? null;
};

export const findFinishedRunOn = async (databaseExecutor: DatabaseExecutor, { userId, runDate }: RunDayRef) => {
  const [finishedRun] = await databaseExecutor
    .select({ id: anomalyCheckRunsTable.id })
    .from(anomalyCheckRunsTable)
    .where(
      and(
        eq(anomalyCheckRunsTable.userId, userId),
        eq(anomalyCheckRunsTable.status, "finished"),
        eq(anomalyCheckRunsTable.runDate, runDate)
      )
    )
    .limit(1);

  return finishedRun ?? null;
};
