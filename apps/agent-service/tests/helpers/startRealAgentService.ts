import type { AddressInfo } from "node:net";
import { createHealthPool, createPool } from "@spiich/db";
import { createLogger } from "@spiich/logger";
import { createAccountingAgentRuntime } from "../../src/agents/accounting/setup/createAccountingAgentRuntime.ts";
import { PostgresStore } from "@mastra/pg";
import { createAgentMemory } from "../../src/agents/accounting/setup/createAgentMemory.ts";
import { createAnomaliesRuntime } from "../../src/agents/anomalies/setup/createAnomaliesRuntime.ts";
import { createMcpToolLoader } from "../../src/agents/shared/tools/createMcpToolLoader.ts";
import { SILENT_CHANGE_SOURCE } from "./constants.ts";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { createDrizzleClient } from "../../src/db/createDrizzleClient.ts";
import { TEST_DATABASE_URL, UNUSED_ACCOUNTING_API_URL } from "./constants.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../../accounting-api/tests/helpers/constants.ts";

/** The real agent-service with Claude and agent_test; anomaly checks need `accountingApiUrl` to read the records. */
export const startRealAgentService = async (accountingMcpUrl: string, accountingApiUrl = UNUSED_ACCOUNTING_API_URL) => {
  const config = loadConfig({
    ...process.env,
    DATABASE_URL: TEST_DATABASE_URL,
    ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY,
    ACCOUNTING_MCP_URL: accountingMcpUrl,
    ACCOUNTING_API_URL: accountingApiUrl,
    ANOMALY_DETECTION_ENABLED: "false",
  });
  const logger = createLogger({ service: "agent-service", level: process.env.TEST_LOG_LEVEL ?? "silent" });
  const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "agent-service-tests" });
  const dbClient = createDrizzleClient(pool);
  const toolLoader = createMcpToolLoader(config.accountingMcp);
  const memory = createAgentMemory(new PostgresStore({ id: "agent-storage", connectionString: TEST_DATABASE_URL }));
  const runtime = createAccountingAgentRuntime({ config, logger, dbClient, toolLoader, memory });
  const anomaliesRuntime = createAnomaliesRuntime({ config, logger, dbClient, toolLoader, memory });
  const healthPool = createHealthPool(TEST_DATABASE_URL, "agent-service-tests");
  const server = createApp({
    config,
    logger,
    accountingAgentRuntime: runtime,
    anomaliesRuntime,
    anomalyChanges: SILENT_CHANGE_SOURCE,
    dbClient,
    healthPool,
  }).listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await healthPool.end();
      await pool.end();
      await toolLoader.close();
    },
  };
};
