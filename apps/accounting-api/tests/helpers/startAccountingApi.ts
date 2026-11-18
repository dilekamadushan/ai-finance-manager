import type { AddressInfo } from "node:net";
import { createHealthPool, createPool } from "@spiich/db";
import { createLogger } from "@spiich/logger";
import { SILENT_CHANGE_SOURCE, TEST_ACCOUNTING_API_KEY } from "./constants.ts";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { createDrizzleClient } from "../../src/db/createDrizzleClient.ts";
import { TEST_DATABASE_URL, TEST_RATE_LIMIT } from "./constants.ts";

/**
 * The real accounting-api on a random port, against accounting_test (migrated and seeded by prepareTestDatabase).
 * Other services' integration tests use it so they talk to the real API instead of a stand-in.
 */
export const startAccountingApi = async () => {
  const config = {
    ...loadConfig({ DATABASE_URL: TEST_DATABASE_URL, ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY }),
    rateLimit: TEST_RATE_LIMIT,
  };
  const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "accounting-api-for-tests" });
  const healthPool = createHealthPool(TEST_DATABASE_URL, "accounting-api-for-tests");
  const logger = createLogger({ service: "accounting-api", level: process.env.TEST_LOG_LEVEL ?? "silent" });
  const app = createApp({
    config,
    dbClient: createDrizzleClient(pool),
    pool,
    healthPool,
    ledgerChanges: SILENT_CHANGE_SOURCE,
    logger,
  });
  const server = app.listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await Promise.all([pool.end(), healthPool.end()]);
    },
  };
};
