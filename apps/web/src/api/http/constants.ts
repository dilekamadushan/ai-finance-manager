/** fetch rejects without a response when the network or the server is unreachable; we report that as status 0. */
export const NETWORK_ERROR_STATUS = 0;

export const CLIENT_ERROR_MIN_STATUS = 400;

export const SERVER_ERROR_MIN_STATUS = 500;

/** The service is missing or down (no route, bad gateway, unavailable, gateway timeout). */
export const UNAVAILABLE_STATUSES: readonly number[] = [NETWORK_ERROR_STATUS, 404, 502, 503, 504];

export const MAX_QUERY_RETRIES = 1;

export const FALLBACK_ERROR_MESSAGE = "Something went wrong. Try again.";

export const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";

export const ABORT_ERROR_NAME = "AbortError";

/** An SSE block is "event: <type>\ndata: <json>"; blocks end with a blank line. */
export const SSE_EVENT_SEPARATOR = "\n\n";

export const SSE_DATA_PREFIX = "data: ";

export const SSE_LINE_SEPARATOR = "\n";
