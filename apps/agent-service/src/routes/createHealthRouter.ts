import { checkDatabase } from "@spiich/db";
import { HTTP_STATUS } from "@spiich/shared";
import { Router } from "express";
import type { HealthDependencies } from "./types.ts";

/** Healthy while its database answers. */
export const createHealthRouter = ({ pool, logger }: HealthDependencies) => {
  const router = Router();

  router.get("/", async (_request, response) => {
    const database = await checkDatabase(pool);

    if (!database.up) {
      logger.warn({ err: database.error }, "health check: database unreachable");
      response.status(HTTP_STATUS.serviceUnavailable).json({ status: "unavailable", database: false });

      return;
    }

    response.status(HTTP_STATUS.ok).json({ status: "ok", database: true });
  });

  return router;
};
