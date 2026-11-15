import type { Database, DatabaseContext } from "./types.ts";
import { handleDbError } from "../errors/handleDbError.ts";

export const runDatabaseQuery = async <T>(
  { database, logger, operation }: DatabaseContext,
  work: (database: Database) => Promise<T>
) => {
  try {
    return await work(database);
  } catch (error) {
    return handleDbError(error, { logger, operation });
  }
};
