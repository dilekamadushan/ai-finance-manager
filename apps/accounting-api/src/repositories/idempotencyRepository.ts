import { and, eq, sql } from "drizzle-orm";
import { idempotencyKeysTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import { IDEMPOTENCY_KEY_TTL } from "./constants.ts";
import type { IdempotencyClaim, IdempotencyKeyRef, IdempotencyRecord, SavedIdempotentResponse } from "./types.ts";

/** True when this request now owns the key: it was unused, or its earlier response had expired. */
export const claimIdempotencyKey = async (
  databaseExecutor: DatabaseExecutor,
  { userId, key, requestHash }: IdempotencyClaim
) => {
  const claimed = await databaseExecutor
    .insert(idempotencyKeysTable)
    .values({ userId, key, requestHash })
    .onConflictDoUpdate({
      target: [idempotencyKeysTable.userId, idempotencyKeysTable.key],
      set: { requestHash, status: "in_progress", responseStatus: null, responseBody: null, createdAt: sql`now()` },
      setWhere: sql`${idempotencyKeysTable.createdAt} < now() - ${IDEMPOTENCY_KEY_TTL}::interval`,
    })
    .returning({ id: idempotencyKeysTable.id });

  return claimed.length > 0;
};

export const findIdempotencyRecord = async (
  databaseExecutor: DatabaseExecutor,
  { userId, key }: IdempotencyKeyRef
): Promise<IdempotencyRecord | null> => {
  const [record] = await databaseExecutor
    .select({
      requestHash: idempotencyKeysTable.requestHash,
      status: idempotencyKeysTable.status,
      responseStatus: idempotencyKeysTable.responseStatus,
      responseBody: idempotencyKeysTable.responseBody,
    })
    .from(idempotencyKeysTable)
    .where(and(eq(idempotencyKeysTable.userId, userId), eq(idempotencyKeysTable.key, key)));

  return record ?? null;
};

export const saveIdempotentResponse = async (
  databaseExecutor: DatabaseExecutor,
  { userId, key, responseStatus, responseBody }: SavedIdempotentResponse
) => {
  await databaseExecutor
    .update(idempotencyKeysTable)
    .set({ status: "completed", responseStatus, responseBody })
    .where(and(eq(idempotencyKeysTable.userId, userId), eq(idempotencyKeysTable.key, key)));
};

/** Frees the key after a server error, so the client's retry runs again instead of replaying the failure. */
export const releaseIdempotencyKey = async (databaseExecutor: DatabaseExecutor, { userId, key }: IdempotencyKeyRef) => {
  await databaseExecutor
    .delete(idempotencyKeysTable)
    .where(and(eq(idempotencyKeysTable.userId, userId), eq(idempotencyKeysTable.key, key)));
};
