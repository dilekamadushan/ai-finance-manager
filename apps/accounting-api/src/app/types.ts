import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { Config } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

export type AppDependencies = {
  config: Config;
  dbClient: DbClient;
  pool: DatabasePool;
  healthPool: DatabasePool;
  logger: Logger;
};
