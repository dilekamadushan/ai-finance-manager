import { HTTP_STATUS } from "@spiich/shared";
import type { NextFunction, Request, Response } from "express";
import { buildProblemDetails } from "@spiich/errors";
import { DomainError } from "@spiich/errors";
import type { RequestTimeLimitOptions } from "../types.ts";

const TIMED_OUT = new DomainError({
  status: HTTP_STATUS.serviceUnavailable,
  title: "Request timed out",
  detail: "The request took too long. Nothing more will be sent for it; try again.",
});

export const createRequestTimeLimit =
  ({ limitMs, logger }: RequestTimeLimitOptions) =>
  (request: Request, response: Response, next: NextFunction) => {
    const timer = setTimeout(() => {
      if (response.headersSent) return;

      logger.warn({ method: request.method, url: request.originalUrl, limitMs }, "request timed out");
      response.status(TIMED_OUT.status).json(buildProblemDetails(TIMED_OUT));
    }, limitMs);

    response.on("finish", () => clearTimeout(timer));
    response.on("close", () => clearTimeout(timer));
    next();
  };
