import type { FieldError, ProblemDetails } from "./types.ts";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: FieldError[];
  readonly requestId: string | null;

  constructor(problem: ProblemDetails) {
    super(problem.detail ?? problem.title);
    this.status = problem.status;
    this.fieldErrors = problem.errors ?? [];
    this.requestId = problem.requestId ?? null;
  }
}
