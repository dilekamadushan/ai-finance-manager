import { ApiError } from "./ApiError.ts";
import { UNAVAILABLE_STATUSES } from "./constants.ts";

export const isUnavailableError = (error: unknown) =>
  error instanceof ApiError && UNAVAILABLE_STATUSES.includes(error.status);
