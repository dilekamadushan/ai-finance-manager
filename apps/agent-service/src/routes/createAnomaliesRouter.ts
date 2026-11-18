import { randomUUID } from "node:crypto";
import { getCorrelationId } from "@spiich/logger";
import { createSseChangeHandler, parseRequest } from "@spiich/middleware";
import { dismissAnomalyRequestSchema, HTTP_STATUS, LIVE_UPDATE_EVENTS, listAnomaliesQuerySchema } from "@spiich/shared";
import type { AnomalyDetectionStart, AnomalyDetectionStatus } from "@spiich/shared";
import { Router } from "express";
import { dismissAnomaly, listAnomalies } from "../services/anomaliesService.ts";
import { anomalyParamsSchema } from "./anomalyParamsSchema.ts";
import type { AnomaliesRouterDependencies } from "./types.ts";

/** The caller's alerts, "Not an anomaly", and "Check now" (a check runs in the background). */
export const createAnomaliesRouter = ({
  dbClient,
  anomalyChanges,
  anomalyDetectionRunner,
  anomalyDetectionAfterPosting,
}: AnomaliesRouterDependencies) => {
  const router = Router();

  // Stays open: an event each time the user's alerts or checks change, so the bell and alerts refetch.
  router.get(
    "/events",
    createSseChangeHandler({ changeSource: anomalyChanges, event: { type: LIVE_UPDATE_EVENTS.anomaliesChanged } })
  );

  router.get("/", async (request, response) => {
    const parsedAnomaliesQuery = parseRequest(listAnomaliesQuerySchema, request.query);
    const userId = request.userId;
    const anomalyList = await listAnomalies({ dbClient, userId, statusFilter: parsedAnomaliesQuery.status });

    response.json(anomalyList);
  });

  router.post("/:anomalyId/dismiss", async (request, response) => {
    const { anomalyId } = parseRequest(anomalyParamsSchema, request.params);
    const parsedDismissBody = parseRequest(dismissAnomalyRequestSchema, request.body);
    const userId = request.userId;
    const dismissedAnomaly = await dismissAnomaly({
      dbClient,
      userId,
      anomalyId,
      note: parsedDismissBody.note || null,
    });

    response.json(dismissedAnomaly);
  });

  router.post("/detection-runs", async (request, response) => {
    const identity = {
      userId: request.userId,
      correlationId: getCorrelationId() ?? randomUUID(),
    };
    const { status } = await anomalyDetectionRunner.startDetection(identity, "manual");
    const checkStart: AnomalyDetectionStart = { status };

    response.status(HTTP_STATUS.accepted).json(checkStart);
  });

  // After the user posted: the check starts once they've stopped posting for a moment, not now.
  router.post("/detection-runs/after-posting", (request, response) => {
    const identity = { userId: request.userId, correlationId: getCorrelationId() ?? randomUUID() };
    const checkStart: AnomalyDetectionStart = { status: "scheduled" };

    anomalyDetectionAfterPosting.scheduleDetection(identity);
    response.status(HTTP_STATUS.accepted).json(checkStart);
  });

  router.get("/detection-runs/current", async (request, response) => {
    const userId = request.userId;
    const detectionStatus: AnomalyDetectionStatus = await anomalyDetectionRunner.readStatus(userId);

    response.json(detectionStatus);
  });

  return router;
};
