import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { Config } from "../config/types.ts";
import type { Database } from "../db/types.ts";

export type AppDependencies = {
  config: Config;
  database: Database;
  pool: DatabasePool;
  healthPool: DatabasePool;
  logger: Logger;
};
