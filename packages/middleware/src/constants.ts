export const CORRELATION_ID_PATTERN = /^[A-Za-z0-9._-]{8,128}$/;

export const READ_ONLY_METHODS: readonly string[] = ["GET", "HEAD", "OPTIONS"];

export const BEARER_PREFIX = "Bearer ";

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const IDEMPOTENCY_KEY_HEADER = "idempotency-key";
export const IDEMPOTENCY_REPLAYED_HEADER = "idempotent-replayed";
export const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;

/** Where the error handler leaves a refused request's reason, for the request log line (`response.locals`). */
export const PROBLEM_LOCALS_KEY = "problem";

export const CLIENT_ERROR_MIN_STATUS = 400;

export const SERVER_ERROR_MIN_STATUS = 500;

/** express.json() reports a body it can't read with these error types, before any route runs. */
export const BODY_PARSE_FAILED = "entity.parse.failed";
export const BODY_TOO_LARGE = "entity.too.large";

/** A comment line every so often keeps an idle event stream open through proxies. */
export const SSE_HEARTBEAT_MS = 25_000;

export const SSE_HEARTBEAT = ": keep-alive\n\n";
