export const REPORT_PATHS = {
  overview: "/reports",
  trialBalance: "/reports/trial-balance",
  incomeStatement: "/reports/income-statement",
  balanceSheet: "/reports/balance-sheet",
  ledger: "/reports/ledger",
} as const;

/** A ledger opened from a report keeps that report in its breadcrumb (`via`), with the report's dates. */
export const VIA_REPORTS = {
  "trial-balance": { label: "Trial balance", path: REPORT_PATHS.trialBalance },
  "income-statement": { label: "Income statement", path: REPORT_PATHS.incomeStatement },
  "balance-sheet": { label: "Balance sheet", path: REPORT_PATHS.balanceSheet },
} as const;

export const REPORT_SEARCH_KEYS = ["asOf", "from", "to", "page", "via"] as const;

export const LEDGER_PAGE_SIZE = 25;

/** The overview's ledger tile only needs the balance, so it asks for a single line. */
export const TILE_LEDGER_PAGE_SIZE = 1;

export const ISO_DATE_FORMAT = "yyyy-MM-dd";

/** Suggested questions that open Ask AI with the question filled in. */
export const REPORT_QUESTIONS = {
  overview: ["What did we spend the most on this year?", "How much cash do we have right now?"],
  trialBalance: ["Which accounts changed the most this month?", "Are there any unusual balances?"],
  incomeStatement: ["Why are expenses higher than revenue?", "What was our biggest expense this year?"],
  balanceSheet: ["How much do we owe right now?", "How much cash do we have?"],
  ledger: ["Explain the biggest changes on this account", "Is anything unusual on this account?"],
} as const;

export const REPORT_SKELETON_ROWS: readonly (readonly string[])[] = Array.from({ length: 6 }, () => [
  "h-4 w-48",
  "h-4 flex-1",
  "h-4 w-24",
]);

export const TILE_SKELETON_ROWS: readonly (readonly string[])[] = [["h-8 w-40"], ["h-4 w-56"]];

/** What the chat's report card calls each report. */
export const REPORT_TITLES = {
  trialBalance: "Trial balance",
  incomeStatement: "Income statement",
  balanceSheet: "Balance sheet",
  accountLedger: "Account ledger",
} as const;
