import { createHealthPool, createPool } from "@spiich/db";
import { createLogger } from "@spiich/logger";
import request from "supertest";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { createDrizzleClient } from "../../src/db/createDrizzleClient.ts";
import { createTestToken } from "./createTestToken.ts";
import { createTestUser } from "./createTestUser.ts";
import { SILENT_CHANGE_SOURCE, TEST_DATABASE_URL, TEST_RATE_LIMIT, TEST_ACCOUNTING_API_KEY } from "./constants.ts";
import type { TestContext, TestContextOptions } from "./types.ts";

export const createTestContext = async ({
  rateLimit = TEST_RATE_LIMIT,
  ledgerChanges = SILENT_CHANGE_SOURCE,
}: TestContextOptions = {}): Promise<TestContext> => {
  const config = {
    ...loadConfig({ DATABASE_URL: TEST_DATABASE_URL, ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY }),
    rateLimit,
  };
  const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "accounting-api-tests" });
  const healthPool = createHealthPool(TEST_DATABASE_URL, "accounting-api-tests");
  const dbClient = createDrizzleClient(pool);
  const userId = await createTestUser(dbClient);
  const app = createApp({
    config,
    dbClient,
    pool,
    healthPool,
    ledgerChanges,
    logger: createLogger({ service: "accounting-api-tests", level: process.env.TEST_LOG_LEVEL ?? "silent" }),
  });

  const api = request.agent(app).set("authorization", `Bearer ${createTestToken(userId)}`);

  return {
    app,
    api,
    dbClient,
    pool,
    userId,
    close: async () => {
      await Promise.all([pool.end(), healthPool.end()]);
    },
  };
};
