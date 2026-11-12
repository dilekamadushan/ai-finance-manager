import { pgSchema } from "drizzle-orm/pg-core";

/** All accounting tables live in the `ledger` Postgres schema, owned by accounting-api only. */
export const ledgerSchema = pgSchema("ledger");
