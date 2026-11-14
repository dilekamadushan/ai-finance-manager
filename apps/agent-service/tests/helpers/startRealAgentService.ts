import type { AddressInfo } from "node:net";
import { createHealthPool } from "@spiich/db";
import { createLogger } from "@spiich/logger";
import { createAgentRuntime } from "../../src/agent/setup/createAgentRuntime.ts";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { TEST_DATABASE_URL } from "./constants.ts";

/** The real agent-service with Claude and agent_test, calling accounting-mcp at `accountingMcpUrl`. */
export const startRealAgentService = async (accountingMcpUrl: string) => {
  const config = loadConfig({ ...process.env, DATABASE_URL: TEST_DATABASE_URL, ACCOUNTING_MCP_URL: accountingMcpUrl });
  const logger = createLogger({ service: "agent-service", level: process.env.TEST_LOG_LEVEL ?? "silent" });
  const runtime = createAgentRuntime({ config, logger });
  const healthPool = createHealthPool(TEST_DATABASE_URL, "agent-service-tests");
  const server = createApp({ config, logger, agentRuntime: runtime, healthPool }).listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: async () => {
      await new Promise((resolve) => server.close(resolve));
      await healthPool.end();
      await runtime.toolLoader.close();
    },
  };
};
