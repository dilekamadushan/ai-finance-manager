import type { Pool } from "pg";

export type PoolTimeouts = {
  connectionMs: number;
  statementMs: number;
  queryMs: number;
  idleInTransactionMs: number;
};

export type CreatePoolOptions = {
  connectionString: string;
  applicationName: string;
  maxConnections?: number;
  timeouts?: Partial<PoolTimeouts>;
};

export type DatabasePool = Pool;

export type PgErrorInfo = { code: string; constraint: string | null; message: string };

export type DatabaseCheck = { up: true } | { up: false; error: unknown };
