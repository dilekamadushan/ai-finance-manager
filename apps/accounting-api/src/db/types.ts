import type { Logger } from "@spiich/logger";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "./schema/index.ts";

export type DbClient = NodePgDatabase<typeof schema>;

export type Transaction = Parameters<Parameters<DbClient["transaction"]>[0]>[0];

/** Queries accept either the database or an open transaction, so services decide the transaction boundary. */
export type DatabaseExecutor = DbClient | Transaction;

/** Where a query runs and what it is for: `operation` (the service function) is logged if it fails. */
export type DatabaseContext = { dbClient: DbClient; logger: Logger; operation: string };
