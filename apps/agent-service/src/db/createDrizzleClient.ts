import type { DatabasePool } from "@spiich/db";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema/index.ts";
import type { DbClient } from "./types.ts";

export const createDrizzleClient = (pool: DatabasePool): DbClient => drizzle(pool, { schema });
