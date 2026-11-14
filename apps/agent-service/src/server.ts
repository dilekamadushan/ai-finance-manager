import { createHealthPool } from "@spiich/db";
import { createAgentRuntime } from "./agent/setup/createAgentRuntime.ts";
import { createApp } from "./app/createApp.ts";
import { config } from "./config/config.ts";
import { EXIT_CODE_FAILURE, SERVICE_NAME } from "./config/constants.ts";
import { logger } from "./logger.ts";

process.on("unhandledRejection", (error) => {
  logger.fatal({ err: error }, "unhandled promise rejection");
  process.exit(EXIT_CODE_FAILURE);
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "uncaught exception");
  process.exit(EXIT_CODE_FAILURE);
});

const agentRuntime = createAgentRuntime({ config, logger });
const healthPool = createHealthPool(config.databaseUrl, SERVICE_NAME);

const app = createApp({ config, logger, agentRuntime, healthPool });
const server = app.listen(config.port);

server.on("listening", () => logger.info({ port: config.port, model: config.llm.model }, "listening"));

server.on("error", (error) => {
  logger.fatal({ err: error }, "server could not start");
  process.exit(EXIT_CODE_FAILURE);
});
