import { HTTP_STATUS, ACCOUNTING_API_KEY_HEADER } from "@spiich/shared";
import { DomainError } from "@spiich/errors";
import type { NextFunction, Request, Response } from "express";
import { isValidApiKey } from "./isValidApiKey.ts";
import type { ApiKeyOptions } from "../types.ts";

const SERVICE_ONLY = new DomainError({
  status: HTTP_STATUS.unauthorized,
  title: "Unauthorized",
  detail: "Only Tally's own services can call this.",
});

/** Internal routes, called by services for no particular user (e.g. listing users for the nightly checks). */
export const requireApiKey =
  ({ apiKey }: ApiKeyOptions) =>
  (request: Request, _response: Response, next: NextFunction) => {
    if (!isValidApiKey(request.header(ACCOUNTING_API_KEY_HEADER), apiKey)) throw SERVICE_ONLY;

    next();
  };
