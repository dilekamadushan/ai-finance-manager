import { HEALTH_POOL_TIMEOUTS } from "./constants.ts";
import { createPool } from "./createPool.ts";
import type { DatabasePool } from "./types.ts";

export const createHealthPool = (connectionString: string, applicationName: string): DatabasePool =>
  createPool({
    connectionString,
    applicationName: `${applicationName}-health`,
    maxConnections: 1,
    timeouts: HEALTH_POOL_TIMEOUTS,
  });
