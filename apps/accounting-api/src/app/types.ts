import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { ChangeSource } from "@spiich/middleware";
import type { Config } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

export type AppDependencies = {
  config: Config;
  dbClient: DbClient;
  pool: DatabasePool;
  healthPool: DatabasePool;
  /** Tells the dashboard's event stream when a user's entries change. */
  ledgerChanges: ChangeSource;
  logger: Logger;
};
