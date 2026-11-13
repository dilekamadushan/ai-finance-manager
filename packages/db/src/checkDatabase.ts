import { HEALTH_CHECK_TIMEOUT_MS } from "./constants.ts";
import type { DatabaseCheck, DatabasePool } from "./types.ts";

/** Never throws and never exceeds the timeout; use a pool from createHealthPool so checks can't starve requests. */
export const checkDatabase = async (
  pool: DatabasePool,
  timeoutMs = HEALTH_CHECK_TIMEOUT_MS
): Promise<DatabaseCheck> => {
  let timer: NodeJS.Timeout | undefined;

  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error(`Database check timed out after ${timeoutMs} ms`)), timeoutMs);
  });

  try {
    await Promise.race([pool.query("SELECT 1"), timeout]);

    return { up: true };
  } catch (error) {
    return { up: false, error };
  } finally {
    clearTimeout(timer);
  }
};
