import type { IncomingMessage } from "node:http";
import { getCorrelationId, type Logger } from "@spiich/logger";
import { pinoHttp } from "pino-http";
import { CLIENT_ERROR_MIN_STATUS, PROBLEM_LOCALS_KEY, SERVER_ERROR_MIN_STATUS } from "../constants.ts";
import type { LoggedRequest, LoggedResponse, RequestLoggerOptions } from "../types.ts";

// A refused request (4xx) is worth seeing: warn. A 5xx is already logged once at error where it failed: info here.
const selectLogLevel = (_request: IncomingMessage, response: LoggedResponse) =>
  response.statusCode >= CLIENT_ERROR_MIN_STATUS && response.statusCode < SERVER_ERROR_MIN_STATUS
    ? ("warn" as const)
    : ("info" as const);

// Adds why a request was refused (e.g. "Account not found"), when the error handler left a reason.
const addProblem = (_request: IncomingMessage, response: LoggedResponse, logObject: object) => {
  const problem = response.locals?.[PROBLEM_LOCALS_KEY];

  return problem ? { ...logObject, problem } : logObject;
};

/** One line per request with its method, URL, status, time, user and correlation id; never the body. */
export const createRequestLogger = (logger: Logger, { ignorePaths }: RequestLoggerOptions) =>
  pinoHttp({
    logger,
    genReqId: (request) => getCorrelationId() ?? String(request.id),
    autoLogging: { ignore: (request) => ignorePaths.includes(request.url ?? "") },
    customLogLevel: selectLogLevel,
    customSuccessObject: addProblem,
    serializers: {
      req: (request: LoggedRequest) => ({ method: request.method, url: request.url }),
      res: (response: LoggedResponse) => ({ statusCode: response.statusCode }),
    },
  });
