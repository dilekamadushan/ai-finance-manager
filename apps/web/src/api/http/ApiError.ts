import type { FieldError, ProblemDetails } from "@spiich/shared";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldError[];
  readonly correlationId: string | null;

  constructor(problem: ProblemDetails) {
    const fieldMessages = problem.errors?.map((error) => error.message).join(" ") || null;
    const detail = problem.detail === problem.title ? null : problem.detail;

    // A specific detail first, then the field messages, then the generic title ("Invalid request").
    super(detail ?? fieldMessages ?? problem.title);
    this.status = problem.status;
    this.fieldErrors = problem.errors ?? [];
    this.correlationId = problem.correlationId ?? null;
  }
}
