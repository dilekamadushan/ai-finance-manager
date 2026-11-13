import pg from "pg";
import { DEFAULT_MAX_CONNECTIONS, DEFAULT_POOL_TIMEOUTS, IDLE_CONNECTION_TIMEOUT_MS } from "./constants.ts";
import type { CreatePoolOptions, DatabasePool } from "./types.ts";

// NUMERIC stays a string so money never passes through a JS float.
pg.types.setTypeParser(pg.types.builtins.NUMERIC, (value) => value);

export const createPool = ({
  connectionString,
  applicationName,
  maxConnections = DEFAULT_MAX_CONNECTIONS,
  timeouts = {},
}: CreatePoolOptions): DatabasePool => {
  const limits = { ...DEFAULT_POOL_TIMEOUTS, ...timeouts };

  return new pg.Pool({
    connectionString,
    application_name: applicationName,
    max: maxConnections,
    idleTimeoutMillis: IDLE_CONNECTION_TIMEOUT_MS,
    connectionTimeoutMillis: limits.connectionMs,
    statement_timeout: limits.statementMs,
    query_timeout: limits.queryMs,
    idle_in_transaction_session_timeout: limits.idleInTransactionMs,
  });
};
