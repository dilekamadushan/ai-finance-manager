import { checkDatabase } from "@spiich/db";
import { createApp } from "./app/createApp.ts";
import { config } from "./config/config.ts";
import { EXIT_CODE_FAILURE } from "./config/constants.ts";
import { dbClient, healthPool, ledgerChanges, pool } from "./db/dbClient.ts";
import { logger } from "./logger.ts";
import { scheduleRecurringTransactionRuns } from "./schedules/scheduleRecurringTransactionRuns.ts";

process.on("unhandledRejection", (error) => {
  logger.fatal({ err: error }, "unhandled promise rejection");
  process.exit(EXIT_CODE_FAILURE);
});

process.on("uncaughtException", (error) => {
  logger.fatal({ err: error }, "uncaught exception");
  process.exit(EXIT_CODE_FAILURE);
});

const databaseStatus = await checkDatabase(healthPool);

if (!databaseStatus.up) {
  logger.fatal({ err: databaseStatus.error }, "database unreachable at startup");
  process.exit(EXIT_CODE_FAILURE);
}

await ledgerChanges.start();

if (config.recurring.enabled) {
  scheduleRecurringTransactionRuns({
    dbClient,
    logger: logger.child({ feature: "recurring" }),
    settings: config.recurring,
  });
}

const app = createApp({ config, dbClient, pool, healthPool, ledgerChanges, logger });
const server = app.listen(config.port);

server.on("listening", () => logger.info({ port: config.port }, "listening"));

server.on("error", (error) => {
  logger.fatal({ err: error }, "server could not start");
  process.exit(EXIT_CODE_FAILURE);
});
