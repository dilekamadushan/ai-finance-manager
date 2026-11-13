import { getCorrelationId, type Logger } from "@spiich/logger";
import { pinoHttp } from "pino-http";
import type { LoggedRequest, LoggedResponse, RequestLoggerOptions } from "./types.ts";

export const createRequestLogger = (logger: Logger, { ignorePaths }: RequestLoggerOptions) =>
  pinoHttp({
    logger,
    genReqId: (request) => getCorrelationId() ?? String(request.id),
    autoLogging: { ignore: (request) => ignorePaths.includes(request.url ?? "") },
    serializers: {
      req: (request: LoggedRequest) => ({ method: request.method, url: request.url }),
      res: (response: LoggedResponse) => ({ statusCode: response.statusCode }),
    },
  });
