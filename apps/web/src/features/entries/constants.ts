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

/** The AI panel's status line while the agent runs a tool. */
export const TOOL_STATUS_TEXT: Record<string, string> = {
  list_accounts: "Looking up your accounts…",
  search_transactions: "Checking earlier entries…",
  get_transaction: "Reading the entry…",
  create_draft_entry: "Saving the draft…",
};

export const THINKING_STATUS_TEXT = "Thinking…";
