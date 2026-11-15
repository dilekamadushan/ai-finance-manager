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

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

/** Used when a request has no token (there is no login yet). Its `sub` is the demo user's id. */
export const DEMO_AUTH_TOKEN =
  "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEiLCJpYXQiOjE3OTQ1MDAwMDB9.0RfmvWF1RjrCbdGMPg8Lqm9MlPG7dE00igxWC8qe7bA";

export const CONVERSATION_TYPES = ["entry", "chat"] as const;

export const AGENT_MESSAGE_MAX_LENGTH = 2000;
