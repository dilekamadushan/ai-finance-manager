import { attachCorrelationId, createRequestTimeLimit, createRequestLogger } from "@spiich/middleware";
import { DEMO_AUTH_TOKEN } from "@spiich/shared";
import express from "express";
import helmet from "helmet";
import { createAuthMiddleware } from "@spiich/middleware";
import { createErrorHandler } from "@spiich/middleware";
import { createIdempotencyMiddleware } from "@spiich/middleware";
import { createRateLimiters } from "@spiich/middleware";
import {
  API_PREFIX,
  HEALTH_PATH,
  INTERNAL_PREFIX,
  JSON_BODY_LIMIT,
  REQUEST_TIME_LIMIT_MS,
  TRUSTED_PROXY_HOPS,
} from "./constants.ts";
import { handleNotFound, requireApiKey } from "@spiich/middleware";
import { createAccountsRouter } from "../routes/createAccountsRouter.ts";
import { createEntriesRouter } from "../routes/createEntriesRouter.ts";
import { createHealthRouter } from "../routes/createHealthRouter.ts";
import { createReportsRouter } from "../routes/createReportsRouter.ts";
import { createExchangeRatesRouter } from "../routes/createExchangeRatesRouter.ts";
import { createDashboardRouter } from "../routes/createDashboardRouter.ts";
import { createRecurringTransactionsRouter } from "../routes/createRecurringTransactionsRouter.ts";
import { createInternalRouter } from "../routes/createInternalRouter.ts";
import { createIdempotencyStore } from "./createIdempotencyStore.ts";
import type { AppDependencies } from "./types.ts";

// Middleware order matters: correlation id first, error handler last.
export const createApp = ({ config, dbClient, healthPool, ledgerChanges, logger }: AppDependencies) => {
  const app = express();
  const idempotencyStore = createIdempotencyStore(dbClient);
  const limiters = createRateLimiters({ limits: config.rateLimit, logger: logger.child({ feature: "rate-limit" }) });

  app.disable("x-powered-by");
  app.set("trust proxy", TRUSTED_PROXY_HOPS);
  app.use(attachCorrelationId);
  app.use(createRequestTimeLimit({ limitMs: REQUEST_TIME_LIMIT_MS, logger: logger.child({ feature: "http" }) }));
  app.use(createRequestLogger(logger, { ignorePaths: [HEALTH_PATH] }));
  app.use(helmet());
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  app.use(HEALTH_PATH, createHealthRouter({ pool: healthPool, logger: logger.child({ feature: "health" }) }));

  app.use(
    API_PREFIX,
    limiters.allRequests,
    limiters.writes,
    createAuthMiddleware({ defaultToken: DEMO_AUTH_TOKEN, apiKey: config.accountingApiKey })
  );

  app.use(
    INTERNAL_PREFIX,
    requireApiKey({ apiKey: config.accountingApiKey }),
    createInternalRouter({ dbClient, logger })
  );

  app.use(
    `${API_PREFIX}/accounts`,
    createIdempotencyMiddleware({ store: idempotencyStore, logger: logger.child({ feature: "idempotency" }) }),
    createAccountsRouter({ dbClient, logger })
  );

  app.use(
    `${API_PREFIX}/entries`,
    createIdempotencyMiddleware({ store: idempotencyStore, logger: logger.child({ feature: "idempotency" }) }),
    createEntriesRouter({ dbClient, logger })
  );

  app.use(
    `${API_PREFIX}/recurring-transactions`,
    createIdempotencyMiddleware({ store: idempotencyStore, logger: logger.child({ feature: "idempotency" }) }),
    createRecurringTransactionsRouter({ dbClient, logger })
  );

  app.use(`${API_PREFIX}/reports`, createReportsRouter({ dbClient, logger }));
  app.use(`${API_PREFIX}/exchange-rates`, createExchangeRatesRouter({ dbClient, logger }));
  app.use(`${API_PREFIX}/dashboard`, createDashboardRouter({ dbClient, ledgerChanges, logger }));

  app.use(handleNotFound);

  app.use(createErrorHandler({ logger: logger.child({ feature: "http" }) }));

  return app;
};
