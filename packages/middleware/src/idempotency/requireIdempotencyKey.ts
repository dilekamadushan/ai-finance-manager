import type { NextFunction, Request, Response } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { DomainError } from "@spiich/errors";
import { IDEMPOTENCY_KEY_HEADER } from "../constants.ts";

const KEY_REQUIRED = new DomainError({
  status: HTTP_STATUS.preconditionRequired,
  title: "Idempotency-Key required",
  detail: "Send an Idempotency-Key header (a new UUID per action, reused on retries) so money is never posted twice.",
});

export const requireIdempotencyKey = (request: Request, _response: Response, next: NextFunction) => {
  if (!request.header(IDEMPOTENCY_KEY_HEADER)) throw KEY_REQUIRED;

  next();
};
