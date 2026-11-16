import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { AccountingAgentRuntime } from "../agents/accounting/types.ts";
import type { AnomaliesRuntime } from "../agents/anomalies/types.ts";
import type { Config } from "../config/types.ts";
import type { DbClient } from "../db/types.ts";

export type AppDependencies = {
  config: Config;
  logger: Logger;
  accountingAgentRuntime: AccountingAgentRuntime;
  anomaliesRuntime: AnomaliesRuntime;
  dbClient: DbClient;
  healthPool: DatabasePool;
};
