import { ApiError } from "./ApiError.ts";
import { FALLBACK_ERROR_MESSAGE } from "./constants.ts";

/** A message for the user; includes the correlation id so support can find the request in the logs. */
export const getErrorMessage = (error: unknown) => {
  if (!(error instanceof ApiError)) return FALLBACK_ERROR_MESSAGE;

  return error.correlationId ? `${error.message} (reference ${error.correlationId})` : error.message;
};
