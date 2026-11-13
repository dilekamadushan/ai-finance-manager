import type { DatabaseContext, Transaction } from "./types.ts";
import { handlePgError } from "../errors/handlePgError.ts";

export const runInTransaction = async <T>(
  { database, logger }: DatabaseContext,
  work: (transaction: Transaction) => Promise<T>
) => {
  try {
    return await database.transaction(work);
  } catch (error) {
    return handlePgError(error, logger);
  }
};
