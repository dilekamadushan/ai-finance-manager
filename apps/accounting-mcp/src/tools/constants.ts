export const TOOL_NAMES = {
  listAccounts: "list_accounts",
  searchTransactions: "search_transactions",
  getTransaction: "get_transaction",
  createDraftEntry: "create_draft_entry",
} as const;

export const SEARCH_MAX_PAGE_SIZE = 50;

export const UNEXPECTED_TOOL_ERROR = "The tool failed unexpectedly. Try again, or ask the user to check Tally.";
