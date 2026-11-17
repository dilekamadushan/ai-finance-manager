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
import { createAnomaliesRouter } from "../routes/createAnomaliesRouter.ts";
import { createConversationsRouter } from "../routes/createConversationsRouter.ts";
import { createHealthRouter } from "../routes/createHealthRouter.ts";
import {
  AGENT_PREFIX,
  HEALTH_PATH,
  JSON_BODY_LIMIT,
  REQUEST_TIME_LIMIT_MARGIN_MS,
  TRUSTED_PROXY_HOPS,
} from "./constants.ts";
import type { AppDependencies } from "./types.ts";

// Middleware order matters: correlation id first, error handler last.
export const createApp = ({
  config,
  logger,
  accountingAgentRuntime,
  anomaliesRuntime,
  anomalyChanges,
  dbClient,
  healthPool,
}: AppDependencies) => {
  const app = express();
  const limiters = createRateLimiters({ limits: config.rateLimit, logger: logger.child({ feature: "rate-limit" }) });
  const httpLogger = logger.child({ feature: "http" });

  app.disable("x-powered-by");
  app.set("trust proxy", TRUSTED_PROXY_HOPS);
  app.use(attachCorrelationId);

  app.use(
    createRequestTimeLimit({
      limitMs: config.agentLimits.timeoutMs + REQUEST_TIME_LIMIT_MARGIN_MS,
      logger: httpLogger,
    })
  );

  app.use(createRequestLogger(logger, { ignorePaths: [HEALTH_PATH] }));
  app.use(helmet());
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.use(
    HEALTH_PATH,
    createHealthRouter({
      pool: healthPool,
      logger: logger.child({ feature: "health" }),
    })
  );

  app.use(
    `${AGENT_PREFIX}/conversations`,
    limiters.allRequests,
    limiters.writes,
    createAuthMiddleware({ defaultToken: DEMO_AUTH_TOKEN, serviceApiKey: config.accountingApi.serviceApiKey }),
    createConversationsRouter({
      accountingAgentRuntime,
      dbClient,
      limits: config.agentLimits,
      logger: logger.child({ feature: "conversations" }),
    })
  );

  app.use(
    `${AGENT_PREFIX}/anomalies`,
    limiters.allRequests,
    limiters.writes,
    createAuthMiddleware({ defaultToken: DEMO_AUTH_TOKEN, serviceApiKey: config.accountingApi.serviceApiKey }),
    createAnomaliesRouter({ dbClient, anomalyChanges, anomalyDetectionRunner: anomaliesRuntime.detectionRunner })
  );

  app.use(handleNotFound);

  app.use(createErrorHandler({ logger: httpLogger }));

  return app;
};
