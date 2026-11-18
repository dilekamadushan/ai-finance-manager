import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { ChangeSource } from "@spiich/middleware";
import type { DbClient } from "../db/types.ts";

export type HealthDependencies = { pool: DatabasePool; logger: Logger };

export type AccountsDependencies = { dbClient: DbClient; logger: Logger };

export type EntriesDependencies = { dbClient: DbClient; logger: Logger };

export type ReportsDependencies = { dbClient: DbClient; logger: Logger };

export type ExchangeRatesDependencies = { dbClient: DbClient; logger: Logger };

export type DashboardDependencies = { dbClient: DbClient; ledgerChanges: ChangeSource; logger: Logger };

export type RecurringTransactionsDependencies = { dbClient: DbClient; logger: Logger };

export type InternalDependencies = { dbClient: DbClient; logger: Logger };
