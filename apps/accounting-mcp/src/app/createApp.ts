import {
  attachCorrelationId,
  createAuthMiddleware,
  createErrorHandler,
  createRateLimiters,
  createRequestLogger,
  createRequestTimeLimit,
  handleNotFound,
} from "@spiich/middleware";
import { DEMO_AUTH_TOKEN } from "@spiich/shared";
import express from "express";
import helmet from "helmet";
import { createHealthRouter } from "../routes/createHealthRouter.ts";
import { createMcpRouter } from "../routes/createMcpRouter.ts";
import { HEALTH_PATH, JSON_BODY_LIMIT, MCP_PATH, REQUEST_TIME_LIMIT_MS, TRUSTED_PROXY_HOPS } from "./constants.ts";
import type { AppDependencies } from "./types.ts";

// Middleware order matters: correlation id first, error handler last.
export const createApp = ({ config, logger }: AppDependencies) => {
  const app = express();
  const limiters = createRateLimiters({ limits: config.rateLimit, logger: logger.child({ feature: "rate-limit" }) });

  app.disable("x-powered-by");
  app.set("trust proxy", TRUSTED_PROXY_HOPS);
  app.use(attachCorrelationId);
  app.use(createRequestTimeLimit({ limitMs: REQUEST_TIME_LIMIT_MS, logger: logger.child({ feature: "http" }) }));
  app.use(createRequestLogger(logger, { ignorePaths: [HEALTH_PATH] }));
  app.use(helmet());
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.use(HEALTH_PATH, createHealthRouter({ config, logger: logger.child({ feature: "health" }) }));

  app.use(
    MCP_PATH,
    limiters.allRequests,
    createAuthMiddleware({ defaultToken: DEMO_AUTH_TOKEN, serviceApiKey: config.serviceApiKey }),
    createMcpRouter({ config, logger })
  );

  app.use(handleNotFound);

  app.use(createErrorHandler({ logger: logger.child({ feature: "http" }) }));

  return app;
};
