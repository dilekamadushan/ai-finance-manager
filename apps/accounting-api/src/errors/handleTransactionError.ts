import { DomainError } from "@spiich/errors";
import { handleDbError } from "./handleDbError.ts";
import type { DbErrorContext } from "./types.ts";

export const handleTransactionError = (error: unknown, context: DbErrorContext): never => {
  if (error instanceof DomainError) throw error;

  return handleDbError(error, context);
};
