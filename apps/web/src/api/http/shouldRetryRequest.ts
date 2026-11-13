import { ApiError } from "./ApiError.ts";
import { CLIENT_ERROR_MIN_STATUS, MAX_QUERY_RETRIES, SERVER_ERROR_MIN_STATUS } from "./constants.ts";

/** Retry once for network and server errors; a 4xx won't change on retry. */
export const shouldRetryRequest = (failureCount: number, error: unknown) => {
  if (failureCount >= MAX_QUERY_RETRIES) return false;

  if (!(error instanceof ApiError)) return true;

  return error.status < CLIENT_ERROR_MIN_STATUS || error.status >= SERVER_ERROR_MIN_STATUS;
};
