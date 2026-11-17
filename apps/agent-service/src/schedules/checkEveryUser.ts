import { randomUUID } from "node:crypto";
import { getTodayIsoDate } from "@spiich/shared";
import { hasFinishedAnomalyDetectionOn } from "../services/anomalyDetectionRunsService.ts";
import type { EveryUserCheck, UserCheck } from "./types.ts";

/** One user's nightly check: skipped when they were already checked today, else run to the end before the next. */
const checkUser = async ({ runner, dbClient, logger, userId }: UserCheck) => {
  const alreadyChecked = await hasFinishedAnomalyDetectionOn({ dbClient, userId, runDate: getTodayIsoDate() });

  if (alreadyChecked) {
    logger.info({ userId }, "scheduled anomaly detection skipped: already checked today");

    return;
  }

  const { status, finished } = await runner.startDetection({ userId, correlationId: randomUUID() }, "scheduled");

  logger.info({ userId, status }, "scheduled anomaly detection");
  await finished;
};

/** Every user accounting-api knows, one after another so the model isn't flooded; one failure doesn't stop the rest. */
export const checkEveryUser = async ({ apiClient, runner, dbClient, logger }: EveryUserCheck) => {
  const { items: users } = await apiClient.listUsers();

  for (const { id: userId } of users) {
    try {
      await checkUser({ runner, dbClient, logger, userId });
    } catch (error) {
      logger.error({ err: error, userId }, "scheduled anomaly detection could not run");
    }
  }

  logger.info({ userCount: users.length }, "scheduled anomaly detection done for every user");
};
