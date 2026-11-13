export const CORRELATION_ID_PATTERN = /^[A-Za-z0-9._-]{8,128}$/;

export const READ_ONLY_METHODS: readonly string[] = ["GET", "HEAD", "OPTIONS"];

export const BEARER_PREFIX = "Bearer ";

export const IDEMPOTENCY_KEY_HEADER = "idempotency-key";
export const IDEMPOTENCY_REPLAYED_HEADER = "idempotent-replayed";
export const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;

export const SERVER_ERROR_MIN_STATUS = 500;
