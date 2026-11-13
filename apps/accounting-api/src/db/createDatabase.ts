import type { DatabasePool } from "@spiich/db";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema/index.ts";
import type { Database } from "./types.ts";

export const createDatabase = (pool: DatabasePool): Database => drizzle(pool, { schema });
