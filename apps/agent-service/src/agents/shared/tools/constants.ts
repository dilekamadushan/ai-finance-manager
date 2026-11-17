export const CALCULATE_TOOL = "calculate";

export const CALCULATION_OPERATIONS = ["add", "subtract", "multiply", "divide", "average", "percentChange"] as const;

/** A plain decimal, maybe negative: "12000", "-350.25"; no thousands separators or currency. */
export const DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;

export const MIN_CALCULATION_VALUES = 2;

/** Amounts keep the ledger's 4 decimals; a percentage keeps 2. */
export const AMOUNT_DECIMALS = 4;

export const PERCENT_DECIMALS = 2;

export const PERCENT = 100;

/** accounting-mcp's tool names, for the allowlists each agent keeps. */
export const MCP_TOOL_NAMES = {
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

/** The accounting-mcp server's key in the MCP client; tools reach the agent as one toolset under this name. */
export const ACCOUNTING_SERVER = "accounting";

/** Request context keys carried from the HTTP request into tool calls. */
export const REQUEST_CONTEXT_KEYS = {
  authorization: "authorization",
  correlationId: "correlationId",
  conversationType: "conversationType",
  userId: "userId",
} as const;

export const AUTHORIZATION_HEADER = "authorization";

export const MCP_TOOLS_UNAVAILABLE = "accounting-mcp tools are unavailable";
