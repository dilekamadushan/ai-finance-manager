export const SERVICE_NAME = "accounting-api";

export const DEFAULT_PORT = 4000;

export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
export const DEFAULT_RATE_LIMIT_MAX = 300;
export const DEFAULT_RATE_LIMIT_WRITE_MAX = 60;

/** Non-zero exit makes Docker restart the container. */
export const EXIT_CODE_FAILURE = 1;

/** Recurring recurring transactions are checked for due runs this often, and once at start-up. */
export const DEFAULT_RECURRING_INTERVAL_MS = 3_600_000;

/** Long enough that it can't be guessed. */
export const MIN_ACCOUNTING_API_KEY_LENGTH = 32;
