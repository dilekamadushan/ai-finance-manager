import type { AccountType, CurrencyCode } from "./types.ts";

export const BASE_CURRENCY: CurrencyCode = "SEK";

export const CURRENCIES: readonly CurrencyCode[] = ["SEK", "USD", "EUR", "GBP"];

export const DEBIT_NORMAL_ACCOUNT_TYPES: readonly AccountType[] = ["asset", "expense"];

export const ACCOUNT_TYPES = ["asset", "liability", "equity", "revenue", "expense"] as const;

/** Account codes are 3–10 digits, e.g. 1930. Mirrors the database CHECK constraint. */
export const ACCOUNT_CODE_PATTERN = /^[0-9]{3,10}$/;

export const CURRENCY_CODE_PATTERN = /^[A-Z]{3}$/;

export const ACCOUNT_NAME_MAX_LENGTH = 100;

export const ENTRY_SIDES = ["debit", "credit"] as const;

/** A line's side in short, as accountants write it: "Dr 5010 Office rent". */
export const ENTRY_SIDE_SHORT_LABELS = { debit: "Dr", credit: "Cr" } as const;

export const ENTRY_STATUS_FILTERS = ["all", "draft", "posted"] as const;

/** Positive decimal with up to 4 decimals, as stored in NUMERIC(19,4). */
export const AMOUNT_PATTERN = /^\d{1,15}(\.\d{1,4})?$/;

/** Exchange rate with up to 8 decimals, as stored in NUMERIC(18,8). */
export const EXCHANGE_RATE_PATTERN = /^\d{1,10}(\.\d{1,8})?$/;

export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const MIN_ENTRY_LINES = 2;

export const ENTRY_DESCRIPTION_MAX_LENGTH = 500;

export const ENTRY_NUMBER_PREFIX = "JE-";

export const DEFAULT_PAGE_SIZE = 25;

export const MAX_PAGE_SIZE = 100;

export const HTTP_STATUS = {
  ok: 200,
  created: 201,
  noContent: 204,
  accepted: 202,
  badRequest: 400,
  unauthorized: 401,
  notFound: 404,
  conflict: 409,
  unprocessable: 422,
  payloadTooLarge: 413,
  preconditionRequired: 428,
  tooManyRequests: 429,
  internalError: 500,
  serviceUnavailable: 503,
} as const;

/** A service calling another sends the accounting API key here, and the user it acts for in the next header. */
export const ACCOUNTING_API_KEY_HEADER = "x-accounting-api-key";

export const ACTING_USER_ID_HEADER = "x-user-id";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

/** Used when a request has no token (there is no login yet). Its `sub` is the demo user's id. */
export const DEMO_AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEiLCJpYXQiOjE3OTQ1MDAwMDB9.0RfmvWF1RjrCbdGMPg8Lqm9MlPG7dE00igxWC8qe7bA";

/** Add with AI, Ask AI, and the manual form asking which accounts a description goes to. */
export const CONVERSATION_TYPES = ["entry", "chat", "suggestion"] as const;

export const AGENT_MESSAGE_MAX_LENGTH = 2000;

/** A user's rating of one AI reply: helpful or not. */
export const FEEDBACK_RATINGS = ["up", "down"] as const;

export const FEEDBACK_COMMENT_MAX_LENGTH = 1000;

/** A warning on an AI answer: claims the records don't back, or the check couldn't run. */
export const VERIFICATION_STATUSES = ["unbacked", "unchecked"] as const;

/** An account as a correction names it, "5460 Cleaning": a code, a space and the name. */
export const ACCOUNT_LABEL_MAX_LENGTH = 120;

export const ACCOUNT_CORRECTION_MAX_ACCOUNTS = 20;

export const ANOMALY_TYPES = ["duplicate", "unusual_amount", "unusual_pattern"] as const;

export const ANOMALY_SEVERITIES = ["high", "medium", "low"] as const;

/** Resolved: the entry was reversed since the alert was raised (found by the next check). */
export const ANOMALY_STATUSES = ["open", "dismissed", "resolved"] as const;

export const ANOMALY_STATUS_FILTERS = ["open", "dismissed", "all"] as const;

/** At most this many alerts are raised by one check, so a confused run can't flood them. */
export const MAX_ANOMALY_FINDINGS = 10;

export const ANOMALY_TITLE_MAX_LENGTH = 120;

export const ANOMALY_REASON_MAX_LENGTH = 1000;

export const ANOMALY_NOTE_MAX_LENGTH = 300;

/** The dashboard's trend charts cover this many months by default (the current month so far included). */
export const DEFAULT_TREND_MONTHS = 6;

export const MAX_TREND_MONTHS = 24;

/** Live update events: a notice that data changed, never the data; the app refetches what it shows. */
export const LIVE_UPDATE_EVENTS = { ledgerChanged: "ledger.changed", anomaliesChanged: "anomalies.changed" } as const;

/** How often a recurring recurring transaction creates a draft. */
export const RECURRING_FREQUENCIES = ["weekly", "monthly", "yearly"] as const;

/** "2026-11-15T…" → "2026-11-15": an ISO date's length. */
export const ISO_DATE_LENGTH = 10;

/** "2026-11-15" → "2026-11": the year and month of an ISO date. */
export const YEAR_MONTH_LENGTH = 7;

/** "2026-11-15" → "2026": the year of an ISO date. */
export const YEAR_LENGTH = 4;

/** "2026-11-15" → "15": where the day starts in an ISO date. */
export const DAY_OF_MONTH_START = 8;

export const MONTH_START_DAY = "-01";

export const YEAR_START_SUFFIX = "-01-01";

/** Dates are calendar days, so date math runs in UTC to avoid daylight-saving shifts. */
export const UTC_MIDNIGHT = "T00:00:00Z";

export const DAYS_PER_WEEK = 7;

export const MONTHS_PER_YEAR = 12;
