export const ACCOUNTS_PATH = "/api/accounts";
export const ENTRIES_PATH = "/api/entries";
export const DRAFT_ENTRIES_PATH = "/api/entries/drafts";
export const HEALTH_PATH = "/api/health";
export const REPORTS_PATH = "/api/reports";
export const RECURRING_PATH = "/api/recurring-transactions";
export const INTERNAL_USERS_PATH = "/internal/users";

export const IDEMPOTENCY_KEY_HEADER = "idempotency-key";

/** No response at all (connection refused, timeout); reported like an HTTP status so callers handle one shape. */
export const UNREACHABLE_STATUS = 0;

/** accounting-api answered, but with a body that isn't the JSON it promised. */
export const INVALID_RESPONSE_STATUS = 502;

export const TIMEOUT_ERROR_NAME = "TimeoutError";

export const MILLISECONDS_PER_SECOND = 1000;

export const SERVER_ERROR_MIN_STATUS = 500;
