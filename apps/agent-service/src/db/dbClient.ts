import { ChangeListener, createHealthPool, createPool } from "@spiich/db";
import { config } from "../config/config.ts";
import { SERVICE_NAME } from "../config/constants.ts";
import { createDrizzleClient } from "./createDrizzleClient.ts";
import { logger } from "../logger.ts";
import { ANOMALY_CHANGES_CHANNEL } from "../repositories/constants.ts";

export const pool = createPool({ connectionString: config.databaseUrl, applicationName: SERVICE_NAME });

export const healthPool = createHealthPool(config.databaseUrl, SERVICE_NAME);

/** Queries agent-service's own tables (alerts and check runs); Mastra reaches its memory tables on its own. */
export const dbClient = createDrizzleClient(pool);

export const anomalyChanges = new ChangeListener({
  connectionString: config.databaseUrl,
  applicationName: SERVICE_NAME,
  channel: ANOMALY_CHANGES_CHANNEL,
  logger: logger.child({ feature: "change-listener" }),
});
