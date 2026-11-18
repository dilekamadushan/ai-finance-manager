import { setLogUserId } from "@spiich/logger";
import { ACTING_USER_ID_HEADER, HTTP_STATUS, ACCOUNTING_API_KEY_HEADER } from "@spiich/shared";
import type { NextFunction, Request, Response } from "express";
import { BEARER_PREFIX, UUID_PATTERN } from "../constants.ts";
import { decodeTokenSubject } from "./decodeTokenSubject.ts";
import { DomainError } from "@spiich/errors";
import { isValidApiKey } from "./isValidApiKey.ts";
import type { AuthOptions } from "../types.ts";

const UNAUTHORIZED = new DomainError({
  status: HTTP_STATUS.unauthorized,
  title: "Unauthorized",
  detail: "The token in the Authorization header can't be read.",
});

const INVALID_API_KEY = new DomainError({
  status: HTTP_STATUS.unauthorized,
  title: "Unauthorized",
  detail: "The API key is not valid.",
});

const MISSING_ACTING_USER = new DomainError({
  status: HTTP_STATUS.badRequest,
  title: "Invalid request",
  detail: "A service call needs the user it acts for in X-User-Id.",
});

/** A service with the accounting API key acts for the user in X-User-Id; that is only trusted together with the key. */
const readActingUserId = (request: Request, apiKey: string | undefined) => {
  if (!isValidApiKey(request.header(ACCOUNTING_API_KEY_HEADER), apiKey)) {
    throw INVALID_API_KEY;
  }

  const actingUserId = request.header(ACTING_USER_ID_HEADER);

  if (!actingUserId || !UUID_PATTERN.test(actingUserId)) throw MISSING_ACTING_USER;

  return actingUserId;
};

/** A user's token, or the default one when there is none; or a service's key and the user it acts for. */
export const createAuthMiddleware =
  ({ defaultToken, apiKey }: AuthOptions) =>
  (request: Request, _response: Response, next: NextFunction) => {
    if (request.header(ACCOUNTING_API_KEY_HEADER) !== undefined) {
      const actingUserId = readActingUserId(request, apiKey);

      request.userId = actingUserId;
      setLogUserId(actingUserId);
      next();

      return;
    }

    const header = request.header("authorization");
    const token = header?.startsWith(BEARER_PREFIX) ? header.slice(BEARER_PREFIX.length) : defaultToken;
    const userId = decodeTokenSubject(token);

    if (!userId) throw UNAUTHORIZED;

    request.userId = userId;
    setLogUserId(userId);
    next();
  };
