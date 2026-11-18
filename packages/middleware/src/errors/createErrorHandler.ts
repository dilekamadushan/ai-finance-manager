import { HTTP_STATUS } from "@spiich/shared";
import type { NextFunction, Request, Response } from "express";
import { buildProblemDetails } from "@spiich/errors";
import { DatabaseError, DomainError } from "@spiich/errors";
import { PROBLEM_LOCALS_KEY } from "../constants.ts";
import { readBodyParserError } from "./readBodyParserError.ts";
import type { ErrorHandlerOptions } from "../types.ts";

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

    const knownError = error instanceof DomainError ? error : readBodyParserError(error);

    if (!knownError && !(error instanceof DatabaseError)) logger.error({ err: error }, "unhandled error");

    const problem = knownError ?? INTERNAL_ERROR;

    // Expected errors aren't logged here: keep the reason so the request's log line can show it.
    if (knownError) response.locals[PROBLEM_LOCALS_KEY] = knownError.message;

    response.status(problem.status).json(buildProblemDetails(problem));
  };
