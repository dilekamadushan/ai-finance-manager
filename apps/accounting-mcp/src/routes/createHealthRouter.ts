import { HTTP_STATUS } from "@spiich/shared";
import { Router } from "express";
import { createAccountingApiClient } from "../clients/createAccountingApiClient.ts";
import { HEALTH_CHECK_TIMEOUT_MS } from "./constants.ts";
import type { HealthDependencies } from "./types.ts";

/** Healthy only while accounting-api answers: every tool depends on it. */
export const createHealthRouter = ({ config, logger }: HealthDependencies) => {
  const router = Router();
  const apiClient = createAccountingApiClient({ ...config.accountingApi, timeoutMs: HEALTH_CHECK_TIMEOUT_MS, logger });

  router.get("/", async (_request, response) => {
    const apiUp = await apiClient.checkHealth();

    // The client has already logged why accounting-api didn't answer.
    if (!apiUp) {
      response.status(HTTP_STATUS.serviceUnavailable).json({ status: "unavailable", accountingApi: false });

      return;
    }

    response.status(HTTP_STATUS.ok).json({ status: "ok", accountingApi: true });
  });

  return router;
};
