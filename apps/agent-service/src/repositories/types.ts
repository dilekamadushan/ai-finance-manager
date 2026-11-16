import type { AnomalyStatusFilter } from "@spiich/shared";
import type { anomaliesTable } from "../db/schema/anomalies.ts";
import type { anomalyCheckRunsTable } from "../db/schema/anomalyCheckRuns.ts";

export type AnomalyRow = typeof anomaliesTable.$inferSelect;

export type NewAnomalyRow = typeof anomaliesTable.$inferInsert;

export type NewCheckRunRow = typeof anomalyCheckRunsTable.$inferInsert;

export type AnomaliesQuery = { userId: string; statusFilter: AnomalyStatusFilter };

export type AnomalyRef = { userId: string; anomalyId: string };

export type AnomalyDismissal = AnomalyRef & { note: string | null };

/** How many findings each step kept: proposed by the finder, verified by code, confirmed by the judge. */
export type CheckRunCounts = { proposedCount: number; verifiedCount: number; confirmedCount: number };

/** Runs still "running" that started before `startedBefore` are closed as failed, with `failure` as the reason. */
export type StaleRunsRef = { userId: string; startedBefore: Date; failure: string };

export type RunFinish = { runId: string; counts: CheckRunCounts & { newAlertCount: number } };

export type RunFailure = { runId: string; failure: string };

export type RunDayRef = { userId: string; runDate: string };
