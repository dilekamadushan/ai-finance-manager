import type { Logger } from "@spiich/logger";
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

export type ChangeHandler = () => void;

/** One Postgres channel; each notification's payload is the id of the user whose data changed. */
export type ChangeListenerOptions = {
  connectionString: string;
  applicationName: string;
  channel: string;
  logger: Logger;
};
