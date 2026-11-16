import type { DatabaseContext, Transaction } from "./types.ts";
import { handleTransactionError } from "../errors/handleTransactionError.ts";

export const runInTransaction = async <T>(
  { dbClient, logger, operation }: DatabaseContext,
  work: (transaction: Transaction) => Promise<T>
) => {
  try {
    return await dbClient.transaction(work);
  } catch (error) {
    return handleTransactionError(error, { logger, operation });
  }
};
