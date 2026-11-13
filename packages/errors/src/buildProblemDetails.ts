import type { ProblemDetails } from "@spiich/shared";
import { getCorrelationId } from "@spiich/logger";
import type { DomainError } from "./DomainError.ts";

export const buildProblemDetails = (
  error: Pick<DomainError, "status" | "title" | "message" | "fieldErrors">
): ProblemDetails => ({
  title: error.title,
  status: error.status,
  detail: error.message,
  errors: error.fieldErrors.length > 0 ? error.fieldErrors : undefined,
  correlationId: getCorrelationId() ?? undefined,
});
