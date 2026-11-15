import type { AddressInfo } from "node:net";
import type { MastraModelConfig } from "@mastra/core/llm";
import { InMemoryStore } from "@mastra/core/storage";
import { createHealthPool } from "@spiich/db";
import { pino } from "pino";
import { createAgentRuntime } from "../../src/agent/setup/createAgentRuntime.ts";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { TEST_DATABASE_URL } from "./constants.ts";
import type { AgentServiceOptions } from "./types.ts";

/** agent-service on a random port with a scripted model and in-memory storage: no Claude, no database. */
export const startAgentService = async ({ mcpUrl, model, maxSteps, logger: testLogger }: AgentServiceOptions) => {
  const config = loadConfig({
    DATABASE_URL: TEST_DATABASE_URL,
    ACCOUNTING_MCP_URL: mcpUrl,
    ANTHROPIC_API_KEY: "test-key-unused",
    ...(maxSteps ? { AGENT_MAX_STEPS: String(maxSteps) } : {}),
  });
  const logger = testLogger ?? pino({ level: process.env.TEST_LOG_LEVEL ?? "silent" });
  const runtime = createAgentRuntime({
    config,
    logger,
    model: model as MastraModelConfig,
    storage: new InMemoryStore(),
  });
  const healthPool = createHealthPool(TEST_DATABASE_URL, "agent-service-tests");
  const listener = createApp({ config, logger, agentRuntime: runtime, healthPool }).listen(0);

  await new Promise((resolve) => listener.once("listening", resolve));

  return {
    url: `http://127.0.0.1:${(listener.address() as AddressInfo).port}`,
    close: async () => {
      await new Promise((resolve) => listener.close(resolve));
      await healthPool.end();
      await runtime.toolLoader.close();
    },
  };
};
