import { HTTP_STATUS, SERVICE_API_KEY_HEADER } from "@spiich/shared";
import { DomainError } from "@spiich/errors";
import type { NextFunction, Request, Response } from "express";
import { isValidServiceApiKey } from "./isValidServiceApiKey.ts";
import type { ServiceKeyOptions } from "./types.ts";

const SERVICE_ONLY = new DomainError({
  status: HTTP_STATUS.unauthorized,
  title: "Unauthorized",
  detail: "Only Tally's own services can call this.",
});

/** Internal routes, called by services for no particular user (e.g. listing users for the nightly checks). */
export const requireServiceApiKey =
  ({ serviceApiKey }: ServiceKeyOptions) =>
  (request: Request, _response: Response, next: NextFunction) => {
    if (!isValidServiceApiKey(request.header(SERVICE_API_KEY_HEADER), serviceApiKey)) throw SERVICE_ONLY;

    next();
  };
