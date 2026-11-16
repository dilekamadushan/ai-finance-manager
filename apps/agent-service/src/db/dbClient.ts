import { createHealthPool, createPool } from "@spiich/db";
import { config } from "../config/config.ts";
import { SERVICE_NAME } from "../config/constants.ts";
import { createDrizzleClient } from "./createDrizzleClient.ts";

export const pool = createPool({ connectionString: config.databaseUrl, applicationName: SERVICE_NAME });

export const healthPool = createHealthPool(config.databaseUrl, SERVICE_NAME);

/** Queries agent-service's own tables (alerts and check runs); Mastra reaches its memory tables on its own. */
export const dbClient = createDrizzleClient(pool);
