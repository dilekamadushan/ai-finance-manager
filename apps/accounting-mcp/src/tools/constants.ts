export const TOOL_NAMES = {
  listAccounts: "list_accounts",
  searchTransactions: "search_transactions",
  getTransaction: "get_transaction",
  createDraftEntry: "create_draft_entry",
  getTrialBalance: "get_trial_balance",
  getIncomeStatement: "get_income_statement",
  getBalanceSheet: "get_balance_sheet",
  getAccountLedger: "get_account_ledger",
  listRecurringTransactions: "list_recurring_transactions",
} as const;

export const LEDGER_MAX_PAGE_SIZE = 100;

export const SEARCH_MAX_PAGE_SIZE = 50;

export const UNEXPECTED_TOOL_ERROR = "The tool failed unexpectedly. Try again, or ask the user to check Tally.";
