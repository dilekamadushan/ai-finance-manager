import type { NextFunction, Request, Response } from "express";
import { createConflictError, createUnprocessableError, createValidationError } from "@spiich/errors";
import {
  IDEMPOTENCY_KEY_HEADER,
  IDEMPOTENCY_KEY_PATTERN,
  IDEMPOTENCY_REPLAYED_HEADER,
  READ_ONLY_METHODS,
  SERVER_ERROR_MIN_STATUS,
} from "./constants.ts";
import { getCurrentUserId } from "./getCurrentUserId.ts";
import { hashRequest } from "./hashRequest.ts";
import type { IdempotencyOptions } from "./types.ts";

/** Storage is passed in, so each service keeps the keys in its own schema. */
export const createIdempotencyMiddleware =
  ({ store, logger }: IdempotencyOptions) =>
  async (request: Request, response: Response, next: NextFunction) => {
    const key = request.header(IDEMPOTENCY_KEY_HEADER);

    if (!key || READ_ONLY_METHODS.includes(request.method)) return next();

    if (!IDEMPOTENCY_KEY_PATTERN.test(key)) {
      throw createValidationError([{ field: IDEMPOTENCY_KEY_HEADER, message: "Use 8-128 letters, digits, - or _" }]);
    }

    const userId = getCurrentUserId(request);
    const requestHash = hashRequest(request);

    const claimed = await store.claim({ userId, key, requestHash });

    if (!claimed) {
      const record = await store.find({ userId, key });

      if (record?.requestHash !== requestHash) {
        throw createUnprocessableError("This Idempotency-Key was already used for a different request");
      }

      if (record.status === "in_progress" || record.responseStatus === null) {
        throw createConflictError("A request with this Idempotency-Key is still being processed");
      }

      logger.info({ idempotencyKey: key }, "replayed saved response for idempotency key");
      response.setHeader(IDEMPOTENCY_REPLAYED_HEADER, "true");
      response.status(record.responseStatus).json(record.responseBody);

      return;
    }

    const sendJson = response.json.bind(response);

    response.json = (body: unknown) => {
      const keyRef = { userId, key };
      const persisted =
        response.statusCode >= SERVER_ERROR_MIN_STATUS
          ? store.release(keyRef)
          : store.save({ ...keyRef, responseStatus: response.statusCode, responseBody: body });

      persisted.catch((error: unknown) =>
        logger.error({ err: error, idempotencyKey: key }, "could not save idempotent response")
      );

      return sendJson(body);
    };

    next();
  };
