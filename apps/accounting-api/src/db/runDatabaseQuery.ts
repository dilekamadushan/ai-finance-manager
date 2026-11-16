import type { DbClient, DatabaseContext } from "./types.ts";
import { handleDbError } from "../errors/handleDbError.ts";

export const runDatabaseQuery = async <T>(
  { dbClient, logger, operation }: DatabaseContext,
  work: (dbClient: DbClient) => Promise<T>
) => {
  try {
    return await work(dbClient);
  } catch (error) {
    return handleDbError(error, { logger, operation });
  }
};
