import type { Logger } from "@spiich/logger";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "./schema/index.ts";

export type Database = NodePgDatabase<typeof schema>;

export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** Queries accept either the database or an open transaction, so services decide the transaction boundary. */
export type DatabaseExecutor = Database | Transaction;

/** Where a query runs and what it is for: `operation` (the service function) is logged if it fails. */
export type DatabaseContext = { database: Database; logger: Logger; operation: string };
