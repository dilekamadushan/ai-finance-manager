import type { Logger } from "@spiich/logger";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "./schema/index.ts";

export type Database = NodePgDatabase<typeof schema>;

export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/** Queries accept either the database or an open transaction, so services decide the transaction boundary. */
export type DatabaseExecutor = Database | Transaction;

export type DatabaseContext = { database: Database; logger: Logger };
