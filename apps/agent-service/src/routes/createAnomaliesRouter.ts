import { randomUUID } from "node:crypto";
import { getCorrelationId } from "@spiich/logger";
import { parseRequest } from "@spiich/middleware";
import { dismissAnomalyRequestSchema, HTTP_STATUS, listAnomaliesQuerySchema } from "@spiich/shared";
import type { AnomalyCheckStart, AnomalyCheckStatus } from "@spiich/shared";
import { Router } from "express";
import { dismissAnomaly, listAnomalies } from "../services/anomaliesService.ts";
import { anomalyParamsSchema } from "./anomalyParamsSchema.ts";
import type { AnomaliesRouterDependencies } from "./types.ts";

/** The caller's alerts, "Not an anomaly", and "Check now" (a check runs in the background). */
export const createAnomaliesRouter = ({ dbClient, anomalyCheckRunner }: AnomaliesRouterDependencies) => {
  const router = Router();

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

  router.post("/checks", async (request, response) => {
    const identity = {
      userId: request.userId,
      authorization: request.header("authorization") ?? "",
      correlationId: getCorrelationId() ?? randomUUID(),
    };
    const { status } = await anomalyCheckRunner.startCheck(identity, "manual");
    const checkStart: AnomalyCheckStart = { status };

    response.status(HTTP_STATUS.accepted).json(checkStart);
  });

  router.get("/checks/current", async (request, response) => {
    const userId = request.userId;
    const checkStatus: AnomalyCheckStatus = await anomalyCheckRunner.readStatus(userId);

    response.json(checkStatus);
  });

  return router;
};
