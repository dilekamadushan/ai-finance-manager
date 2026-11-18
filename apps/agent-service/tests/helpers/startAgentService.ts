import type { AddressInfo } from "node:net";
import type { MastraModelConfig } from "@mastra/core/llm";
import { InMemoryStore } from "@mastra/core/storage";
import { createHealthPool, createPool } from "@spiich/db";
import { pino } from "pino";
import { createAccountingAgentRuntime } from "../../src/agents/accounting/setup/createAccountingAgentRuntime.ts";
import { createAgentMemory } from "../../src/agents/accounting/setup/createAgentMemory.ts";
import { createAnomaliesRuntime } from "../../src/agents/anomalies/setup/createAnomaliesRuntime.ts";
import { createMcpToolLoader } from "../../src/agents/shared/tools/createMcpToolLoader.ts";
import { SILENT_CHANGE_SOURCE } from "./constants.ts";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { createDrizzleClient } from "../../src/db/createDrizzleClient.ts";
import { ALL_CLAIMS_BACKED, TEST_DATABASE_URL, UNUSED_ACCOUNTING_API_URL } from "./constants.ts";
import { createScriptedModel } from "./createScriptedModel.ts";
import type { AgentServiceOptions } from "./types.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../../accounting-api/tests/helpers/constants.ts";

/** agent-service on a random port with a scripted model and in-memory storage: no Claude, no database. */
export const startAgentService = async ({
  mcpUrl,
  model,
  maxSteps,
  logger: testLogger,
  verifierSteps = [{ text: ALL_CLAIMS_BACKED }],
  verifierModel = createScriptedModel(verifierSteps),
}: AgentServiceOptions) => {
  const config = loadConfig({
    DATABASE_URL: TEST_DATABASE_URL,
    ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY,
    ACCOUNTING_MCP_URL: mcpUrl,
    ANTHROPIC_API_KEY: "test-key-unused",
    ACCOUNTING_API_URL: UNUSED_ACCOUNTING_API_URL,
    ANOMALY_DETECTION_ENABLED: "false",
    ...(maxSteps ? { AGENT_MAX_STEPS: String(maxSteps) } : {}),
  });
  const logger = testLogger ?? pino({ level: process.env.TEST_LOG_LEVEL ?? "silent" });
  const pool = createPool({ connectionString: TEST_DATABASE_URL, applicationName: "agent-service-tests" });
  const dbClient = createDrizzleClient(pool);
  const toolLoader = createMcpToolLoader(config.accountingMcp);
  const memory = createAgentMemory(new InMemoryStore());
  const runtime = createAccountingAgentRuntime({
    dbClient,
    config,
    logger,
    toolLoader,
    memory,
    model: model as MastraModelConfig,
    verifierModel: verifierModel as MastraModelConfig,
  });
  const healthPool = createHealthPool(TEST_DATABASE_URL, "agent-service-tests");
  const anomaliesRuntime = createAnomaliesRuntime({
    config,
    logger,
    dbClient,
    toolLoader,
    memory,
    finderModel: model as MastraModelConfig,
    judgeModel: model as MastraModelConfig,
    verifierModel: verifierModel as MastraModelConfig,
  });
  const listener = createApp({
    config,
    logger,
    accountingAgentRuntime: runtime,
    anomaliesRuntime,
    anomalyChanges: SILENT_CHANGE_SOURCE,
    dbClient,
    healthPool,
  }).listen(0);

  await new Promise((resolve) => listener.once("listening", resolve));

  return {
    verifierModel,
    url: `http://127.0.0.1:${(listener.address() as AddressInfo).port}`,
    close: async () => {
      await new Promise((resolve) => listener.close(resolve));
      await healthPool.end();
      await pool.end();
      await toolLoader.close();
    },
  };
};
