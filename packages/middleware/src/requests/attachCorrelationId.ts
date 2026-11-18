import { randomUUID } from "node:crypto";
import { logContext } from "@spiich/logger";
import type { NextFunction, Request, Response } from "express";
import { CORRELATION_ID_HEADER } from "@spiich/logger";
import { CORRELATION_ID_PATTERN } from "../constants.ts";

export const attachCorrelationId = (request: Request, response: Response, next: NextFunction) => {
  const incoming = request.header(CORRELATION_ID_HEADER);
  const correlationId = incoming && CORRELATION_ID_PATTERN.test(incoming) ? incoming : randomUUID();

  response.setHeader(CORRELATION_ID_HEADER, correlationId);
  logContext.run({ correlationId }, next);
};
