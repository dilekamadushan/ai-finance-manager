import type { DatabasePool } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import type { Database } from "../db/types.ts";

export type HealthDependencies = { pool: DatabasePool; logger: Logger };

export type AccountsDependencies = { database: Database; logger: Logger };

export type EntriesDependencies = { database: Database; logger: Logger };

export type ReportsDependencies = { database: Database; logger: Logger };
