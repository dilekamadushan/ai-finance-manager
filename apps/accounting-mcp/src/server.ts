import { createApp } from "./app/createApp.ts";
import { config } from "./config/config.ts";
import { EXIT_CODE_FAILURE } from "./config/constants.ts";
import { logger } from "./logger.ts";

process.on("unhandledRejection", (error) => {
  logger.fatal({ err: error }, "unhandled promise rejection");
  process.exit(EXIT_CODE_FAILURE);
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "uncaught exception");
  process.exit(EXIT_CODE_FAILURE);
});

const app = createApp({ config, logger });
const server = app.listen(config.port);

server.on("listening", () =>
  logger.info({ port: config.port, accountingApi: config.accountingApi.baseUrl }, "listening")
);

server.on("error", (error) => {
  logger.fatal({ err: error }, "server could not start");
  process.exit(EXIT_CODE_FAILURE);
});
