import { rateLimit } from "express-rate-limit";
import { HTTP_STATUS } from "@spiich/shared";
import { DomainError } from "@spiich/errors";
import { READ_ONLY_METHODS } from "../constants.ts";
import type { RateLimitDependencies } from "../types.ts";

const TOO_MANY_REQUESTS = new DomainError({
  status: HTTP_STATUS.tooManyRequests,
  title: "Too many requests",
  detail: "Slow down and try again shortly.",
});

export const createRateLimiters = ({ limits, logger }: RateLimitDependencies) => ({
  allRequests: rateLimit({
    windowMs: limits.windowMs,
    limit: limits.max,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (request, _response, next) => {
      logger.warn({ ip: request.ip, limit: "all requests" }, "rate limit reached");
      next(TOO_MANY_REQUESTS);
    },
  }),
  writes: rateLimit({
    windowMs: limits.windowMs,
    limit: limits.writeMax,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skip: (request) => READ_ONLY_METHODS.includes(request.method),
    handler: (request, _response, next) => {
      logger.warn({ ip: request.ip, limit: "writes" }, "rate limit reached");
      next(TOO_MANY_REQUESTS);
    },
  }),
});
