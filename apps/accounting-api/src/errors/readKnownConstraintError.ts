import { readPgError } from "@spiich/db";
import { DomainError } from "@spiich/errors";
import { CONSTRAINT_ERRORS } from "./constants.ts";

// A database refusal we answer on purpose
export const readKnownConstraintError = (error: unknown): DomainError | null => {
  const constraint = readPgError(error)?.constraint;
  const constraintError = constraint ? CONSTRAINT_ERRORS[constraint] : undefined;

  if (!constraintError) return null;

  const { status, field, message } = constraintError;

  return new DomainError({
    status,
    title: "Request can't be completed",
    detail: message,
    fieldErrors: field ? [{ field, message }] : [],
  });
};
