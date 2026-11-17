export const MIN_LINES = 2;

export const RATE_PATTERN = /^\d+(\.\d{1,6})?$/;

export const FORM_FIELDS = ["date", "description", "currency", "exchangeRate"] as const;

/** API line errors look like "lines.0.accountId"; the form shows an amount error on the debit field. */
export const SERVER_LINE_FIELD_PATTERN = /^lines\.(\d+)\.(accountId|amount|memo)$/;

/** Loading shapes for the entry form: heading, date/description/currency, two lines, balance, buttons. */
export const FORM_SKELETON_ROWS: readonly (readonly string[])[] = [
  ["h-5 w-32"],
  ["h-11 w-40", "h-11 flex-1", "h-11 w-36"],
  ["h-11 flex-1", "h-11 w-28", "h-11 w-28"],
  ["h-11 flex-1", "h-11 w-28", "h-11 w-28"],
  ["h-12 flex-1"],
  ["ml-auto h-11 w-32", "h-11 w-28"],
];

/** The form asks the AI for accounts once the description has stopped changing for this long. */
export const SUGGESTION_DEBOUNCE_MS = 800;

export const MIN_SUGGESTION_DESCRIPTION_LENGTH = 3;

export const NEW_ENTRY_PATH = "/entries/new";

/** Add with AI opened with a description (e.g. from the dashboard) shows it in the input, ready to send. */
export const DESCRIPTION_SEARCH_PARAM = "description";
