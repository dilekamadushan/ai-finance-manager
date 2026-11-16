import type { PoolTimeouts } from "./types.ts";

export const DEFAULT_MAX_CONNECTIONS = 10;

/** No query or transaction may hang forever: every limit below frees the connection when it is hit. */
export const DEFAULT_POOL_TIMEOUTS: PoolTimeouts = {
  connectionMs: 5_000, // waiting for a free connection from the pool
  statementMs: 30_000, // Postgres cancels a query running longer than this
  queryMs: 35_000, // the client gives up even if Postgres can't be reached to cancel
  idleInTransactionMs: 60_000, // Postgres ends a transaction left open and idle
};

export const IDLE_CONNECTION_TIMEOUT_MS = 30_000;

/** Health checks must answer before Docker's 3-second healthcheck timeout. */
export const HEALTH_CHECK_TIMEOUT_MS = 2_000;

/** Health checks get their own single connection so a hanging check never takes connections from real requests. */
export const HEALTH_POOL_TIMEOUTS: PoolTimeouts = {
  connectionMs: HEALTH_CHECK_TIMEOUT_MS,
  statementMs: HEALTH_CHECK_TIMEOUT_MS,
  queryMs: HEALTH_CHECK_TIMEOUT_MS,
  idleInTransactionMs: HEALTH_CHECK_TIMEOUT_MS,
};

export const PG_ERROR_CODE_LENGTH = 5;

/** After losing its connection, a change listener tries again this often. */
export const LISTENER_RECONNECT_DELAY_MS = 5_000;
