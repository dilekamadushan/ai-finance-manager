import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { anomaliesTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import { ANOMALY_LIST_LIMIT } from "./constants.ts";
import type { AnomaliesQuery, AnomalyDismissal, AnomalyRow, NewAnomalyRow } from "./types.ts";

export const selectAnomalies = (
  databaseExecutor: DatabaseExecutor,
  { userId, statusFilter }: AnomaliesQuery
): Promise<AnomalyRow[]> =>
  databaseExecutor
    .select()
    .from(anomaliesTable)
    .where(
      and(
        eq(anomaliesTable.userId, userId),
        statusFilter === "all" ? undefined : eq(anomaliesTable.status, statusFilter)
      )
    )
    // Most serious first (the enum is declared high, medium, low), newest first within each.
    .orderBy(asc(anomaliesTable.severity), desc(anomaliesTable.foundAt))
    .limit(ANOMALY_LIST_LIMIT);

/** An alert that is already there (same entry and type, or the same duplicate pair) is kept as it is. */
export const insertAnomalies = async (databaseExecutor: DatabaseExecutor, anomalyRows: NewAnomalyRow[]) => {
  if (anomalyRows.length === 0) return [];

  return databaseExecutor
    .insert(anomaliesTable)
    .values(anomalyRows)
    .onConflictDoNothing()
    .returning({ id: anomaliesTable.id });
};

export const markAnomalyDismissed = async (
  databaseExecutor: DatabaseExecutor,
  { userId, anomalyId, note }: AnomalyDismissal
) => {
  const [dismissed] = await databaseExecutor
    .update(anomaliesTable)
    .set({ status: "dismissed", dismissNote: note, dismissedAt: sql`now()` })
    .where(and(eq(anomaliesTable.id, anomalyId), eq(anomaliesTable.userId, userId)))
    .returning({ id: anomaliesTable.id });

  return dismissed ?? null;
};

/** Only open alerts are resolved; a dismissed one keeps the user's decision. */
export const markAnomaliesResolved = (databaseExecutor: DatabaseExecutor, userId: string, anomalyIds: string[]) =>
  databaseExecutor
    .update(anomaliesTable)
    .set({ status: "resolved", resolvedAt: sql`now()` })
    .where(
      and(eq(anomaliesTable.userId, userId), eq(anomaliesTable.status, "open"), inArray(anomaliesTable.id, anomalyIds))
    );
