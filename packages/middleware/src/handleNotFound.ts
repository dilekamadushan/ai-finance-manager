import type { Request, Response } from "express";
import { HTTP_STATUS } from "@spiich/shared";
import { buildProblemDetails } from "@spiich/errors";

export const handleNotFound = (request: Request, response: Response) => {
  response.status(HTTP_STATUS.notFound).json(
    buildProblemDetails({
      status: HTTP_STATUS.notFound,
      title: "Not found",
      message: `No route for ${request.method} ${request.path}`,
      fieldErrors: [],
    })
  );
};
