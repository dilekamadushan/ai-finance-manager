import { PostgresStore } from "@mastra/pg";
import { createAccountingAgentRuntime } from "./agents/accounting/setup/createAccountingAgentRuntime.ts";
import { createAgentMemory } from "./agents/accounting/setup/createAgentMemory.ts";
import { createAnomaliesRuntime } from "./agents/anomalies/setup/createAnomaliesRuntime.ts";
import { createMcpToolLoader } from "./agents/shared/tools/createMcpToolLoader.ts";
import { createApp } from "./app/createApp.ts";
import { config } from "./config/config.ts";
import { EXIT_CODE_FAILURE } from "./config/constants.ts";
import { anomalyChanges, dbClient, healthPool } from "./db/dbClient.ts";
import { logger } from "./logger.ts";
import { startSchedules } from "./schedules/startSchedules.ts";

const toolLoader = createMcpToolLoader(config.accountingMcp);
// Agent memory (conversations and each user's profile)
const memory = createAgentMemory(new PostgresStore({ id: "agent-storage", connectionString: config.databaseUrl }));
const accountingAgentRuntime = createAccountingAgentRuntime({ config, logger, dbClient, toolLoader, memory });
const anomaliesRuntime = createAnomaliesRuntime({ config, logger, dbClient, toolLoader, memory });

startSchedules({ config, dbClient, anomaliesRuntime });

await anomalyChanges.start();

const app = createApp({
  config,
  logger,
  accountingAgentRuntime,
  anomaliesRuntime,
  anomalyChanges,
  dbClient,
  healthPool,
});
const server = app.listen(config.port);

server.on("listening", () => logger.info({ port: config.port, model: config.llm.model }, "listening"));

server.on("error", (error) => {
  logger.fatal({ err: error }, "server could not start");
  process.exit(EXIT_CODE_FAILURE);
});

process.on("unhandledRejection", (error) => {
  logger.fatal({ err: error }, "unhandled promise rejection");
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "uncaught exception");
});
