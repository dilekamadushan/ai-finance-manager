import { readPgError } from "@spiich/db";
import type { Logger } from "@spiich/logger";
import { DatabaseError, DomainError } from "@spiich/errors";
import { CONSTRAINT_ERRORS, TRIGGER_CONSTRAINTS } from "./constants.ts";

/** Logs every database failure once, then throws a DomainError (409/422) or a DatabaseError (500). */
export const handlePgError = (error: unknown, logger: Logger): never => {
  if (error instanceof DomainError) throw error;

  const pgError = readPgError(error);
  const constraint = pgError?.constraint ?? null;
  const known = constraint ? CONSTRAINT_ERRORS[constraint] : undefined;

  if (!constraint || !known) {
    logger.error({ err: error, code: pgError?.code }, "database operation failed");

    throw new DatabaseError(error);
  }

  if (TRIGGER_CONSTRAINTS.includes(constraint)) {
    logger.warn({ constraint }, "ledger trigger rejected a write the API should have caught first");
  } else {
    logger.info({ constraint, status: known.status }, "database rejected a write");
  }

  const fieldErrors = known.field ? [{ field: known.field, message: known.message }] : [];

  throw new DomainError({
    status: known.status,
    title: "Request can't be completed",
    detail: known.message,
    fieldErrors,
  });
};
