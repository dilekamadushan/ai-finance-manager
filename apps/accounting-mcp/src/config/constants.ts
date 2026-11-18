export const SERVICE_NAME = "accounting-mcp";

export const SERVICE_VERSION = "0.1.0";

export const DEFAULT_PORT = 4100;

/** Calls to accounting-api give up after this; its own request limit is 32 s. */
export const DEFAULT_ACCOUNTING_API_TIMEOUT_MS = 35_000;

export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
export const DEFAULT_RATE_LIMIT_MAX = 300;
export const DEFAULT_RATE_LIMIT_WRITE_MAX = 300;

/** Non-zero exit makes Docker restart the container. */
export const EXIT_CODE_FAILURE = 1;

/** Long enough that it can't be guessed. */
export const MIN_ACCOUNTING_API_KEY_LENGTH = 32;
