import { setLogUserId } from "@spiich/logger";
import { HTTP_STATUS } from "@spiich/shared";
import type { NextFunction, Request, Response } from "express";
import { BEARER_PREFIX } from "./constants.ts";
import { decodeTokenSubject } from "./decodeTokenSubject.ts";
import { DomainError } from "@spiich/errors";
import type { AuthOptions } from "./types.ts";

const UNAUTHORIZED = new DomainError({
  status: HTTP_STATUS.unauthorized,
  title: "Unauthorized",
  detail: "The token in the Authorization header can't be read.",
});

/** No token means the default token is used. The user id goes on `req.userId` and on every log line. */
export const createAuthMiddleware =
  ({ defaultToken }: AuthOptions) =>
  (request: Request, _response: Response, next: NextFunction) => {
    const header = request.header("authorization");
    const token = header?.startsWith(BEARER_PREFIX) ? header.slice(BEARER_PREFIX.length) : defaultToken;
    const userId = decodeTokenSubject(token);

    if (!userId) throw UNAUTHORIZED;

    request.userId = userId;
    setLogUserId(userId);
    next();
  };
