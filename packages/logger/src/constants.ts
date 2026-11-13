export const DEFAULT_LOG_LEVEL = "info";

export const PRETTY_LOG_FORMAT = "pretty";

export const REDACTED_PATHS: readonly string[] = [
  "req.headers.authorization",
  "req.headers.cookie",
  "headers.authorization",
  "headers.cookie",
  "email",
  "*.email",
  "password",
  "*.password",
];

export const CORRELATION_ID_HEADER = "x-correlation-id";
