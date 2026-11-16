/** "2026-11-15" → "2026-11": the year and month of an ISO date. */
export const YEAR_MONTH_LENGTH = 7;

/** Without a start date, the income statement and the ledger cover the month of their end date so far. */
export const MONTH_START_DAY = "-01";

/** "2026-11-15" → "2026": the year of an ISO date. */
export const YEAR_LENGTH = 4;

/** "2026-11-15" → "15": where the day starts in an ISO date. */
export const DAY_OF_MONTH_START = 8;

export const YEAR_START_SUFFIX = "-01-01";

/** Dates are calendar days, so date math runs in UTC to avoid daylight-saving shifts. */
export const UTC_MIDNIGHT = "T00:00:00Z";

/** Health figures (average net, margin, runway) cover this many whole months before the current one. */
export const HEALTH_MONTH_COUNT = 6;
