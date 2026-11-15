import { DatabaseError } from "@spiich/errors";
import { readKnownConstraintError } from "./readKnownConstraintError.ts";
import type { DbErrorContext } from "./types.ts";

export const handleDbError = (error: unknown, { logger, operation }: DbErrorContext): never => {
  const constraintError = readKnownConstraintError(error);

  if (constraintError) throw constraintError;

  logger.error({ err: error, operation }, "database operation failed");

  throw new DatabaseError(error);
};
