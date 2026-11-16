import { sql } from "drizzle-orm";
import type { DatabaseExecutor } from "../db/types.ts";
import { ANOMALY_CHANGES_CHANNEL } from "./constants.ts";

/** Via Postgres, not in memory: sent only after commit, and every instance hears it, incl. the one holding the SSE. */
export const sendAnomaliesChange = async (databaseExecutor: DatabaseExecutor, userId: string) => {
  await databaseExecutor.execute(sql`SELECT pg_notify(${ANOMALY_CHANGES_CHANNEL}, ${userId})`);
};
