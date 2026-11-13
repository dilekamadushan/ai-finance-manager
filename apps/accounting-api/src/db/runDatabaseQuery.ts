import type { Database, DatabaseContext } from "./types.ts";
import { handlePgError } from "../errors/handlePgError.ts";

export const runDatabaseQuery = async <T>(
  { database, logger }: DatabaseContext,
  work: (database: Database) => Promise<T>
) => {
  try {
    return await work(database);
  } catch (error) {
    return handlePgError(error, logger);
  }
};
