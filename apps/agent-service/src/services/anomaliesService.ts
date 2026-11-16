import { createNotFoundError } from "@spiich/errors";
import type { AnomalyList, DismissedAnomaly } from "@spiich/shared";
import {
  insertAnomalies,
  markAnomaliesResolved,
  markAnomalyDismissed,
  selectAnomalies,
} from "../repositories/anomaliesRepository.ts";
import { sendAnomaliesChange } from "../repositories/changesRepository.ts";
import { findLatestFinishedRun, markRunFinished } from "../repositories/anomalyDetectionRunsRepository.ts";
import { buildNewAnomalyRow, mapAnomaly } from "../mappers/anomalyMapper.ts";
import { ANOMALY_NOT_FOUND } from "./constants.ts";
import type {
  DismissAnomalyOptions,
  ListAnomaliesOptions,
  FinishAnomalyDetectionRunOptions,
  ResolveAnomaliesOptions,
} from "./types.ts";

/** The user's alerts with the status asked for, most serious and then newest first, and when their records were last checked. */
export const listAnomalies = async ({ dbClient, userId, statusFilter }: ListAnomaliesOptions): Promise<AnomalyList> => {
  const [anomalyRows, latestFinishedRun] = await Promise.all([
    selectAnomalies(dbClient, { userId, statusFilter }),
    findLatestFinishedRun(dbClient, userId),
  ]);

  return { items: anomalyRows.map(mapAnomaly), lastCheckedAt: latestFinishedRun?.finishedAt?.toISOString() ?? null };
};

/** Another user's alert was not found either, so both answer 404. */
export const dismissAnomaly = async ({
  dbClient,
  userId,
  anomalyId,
  note,
}: DismissAnomalyOptions): Promise<DismissedAnomaly> => {
  const dismissed = await markAnomalyDismissed(dbClient, { userId, anomalyId, note });

  if (!dismissed) throw createNotFoundError(ANOMALY_NOT_FOUND);

  await sendAnomaliesChange(dbClient, userId);

  return { id: dismissed.id, status: "dismissed" };
};

/** Finishes a run: its new alerts (a repeat of a stored one is skipped) and its counts, together. */
export const finishAnomalyDetectionRun = async ({
  dbClient,
  userId,
  runId,
  counts,
  confirmedAnomalies,
}: FinishAnomalyDetectionRunOptions) => {
  const anomalyRows = confirmedAnomalies.map((confirmedAnomaly) => buildNewAnomalyRow(userId, runId, confirmedAnomaly));

  return dbClient.transaction(async (transaction) => {
    const insertedAlerts = await insertAnomalies(transaction, anomalyRows);
    const newAlertCount = insertedAlerts.length;

    await markRunFinished(transaction, { runId, counts: { ...counts, newAlertCount } });
    await sendAnomaliesChange(transaction, userId);

    return { newAlertCount };
  });
};

export const resolveAnomalies = async ({ dbClient, userId, anomalyIds }: ResolveAnomaliesOptions) => {
  if (anomalyIds.length === 0) return;

  await markAnomaliesResolved(dbClient, userId, anomalyIds);
  await sendAnomaliesChange(dbClient, userId);
};
