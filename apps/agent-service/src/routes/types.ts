import type { DbClient } from "../db/types.ts";
import type { AnomalyDetectionAfterPosting, AnomalyDetectionRunner } from "../agents/anomalies/types.ts";
import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { ChangeSource } from "@spiich/middleware";
import type { AccountingAgentRuntime } from "../agents/accounting/types.ts";
import type { AgentLimits } from "../config/types.ts";

export type ConversationsDependencies = {
  accountingAgentRuntime: AccountingAgentRuntime;
  dbClient: DbClient;
  limits: AgentLimits;
  logger: Logger;
};

export type HealthDependencies = { pool: DatabasePool; logger: Logger };

export type AnomaliesRouterDependencies = {
  dbClient: DbClient;
  anomalyChanges: ChangeSource;
  anomalyDetectionRunner: AnomalyDetectionRunner;
  anomalyDetectionAfterPosting: AnomalyDetectionAfterPosting;
};
