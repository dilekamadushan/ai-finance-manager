import { HTTP_STATUS } from "@spiich/shared";
import type { NextFunction, Request, Response } from "express";
import { buildProblemDetails } from "@spiich/errors";
import { DatabaseError, DomainError } from "@spiich/errors";
import type { ErrorHandlerOptions } from "./types.ts";

const INTERNAL_ERROR = new DomainError({
  status: HTTP_STATUS.internalError,
  title: "Something went wrong",
  detail: "The request failed on our side. Try again, and quote the correlation id if it keeps happening.",
});

export const createErrorHandler =
  ({ logger }: ErrorHandlerOptions) =>
  // eslint-disable-next-line max-params -- Express recognises error handlers by their four arguments.
  (error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (response.headersSent) {
      logger.warn({ err: error }, "error after the response was already sent (e.g. after a timeout)");

      return;
    }

    const known = error instanceof DomainError ? error : null;

    if (!known && !(error instanceof DatabaseError)) logger.error({ err: error }, "unhandled error");

    const problem = known ?? INTERNAL_ERROR;

    response.status(problem.status).json(buildProblemDetails(problem));
  };
