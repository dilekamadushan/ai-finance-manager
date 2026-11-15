import type { ConversationType, ReportResultKind } from "@spiich/shared";

export const ASK_USER_TOOL = "ask_user";

export const CALCULATE_TOOL = "calculate";

export const CALCULATION_OPERATIONS = ["add", "subtract", "multiply", "divide", "average", "percentChange"] as const;

/** A plain decimal, maybe negative: "12000", "-350.25"; no thousands separators or currency. */
export const DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;

export const MIN_CALCULATION_VALUES = 2;

/** Amounts keep the ledger's 4 decimals; a percentage keeps 2. */
export const AMOUNT_DECIMALS = 4;

export const PERCENT_DECIMALS = 2;

export const PERCENT = 100;

export const CREATE_DRAFT_ENTRY_TOOL = "create_draft_entry";

export const SEARCH_TRANSACTIONS_TOOL = "search_transactions";

/** The report tools and the result each one shows under the answer. */
export const REPORT_RESULT_KINDS: Record<string, ReportResultKind> = {
  get_trial_balance: "trialBalance",
  get_income_statement: "incomeStatement",
  get_balance_sheet: "balanceSheet",
  get_account_ledger: "accountLedger",
};

/**
 * The accounting-mcp tools each conversation type may use; a tool on neither list (e.g. a new one) reaches neither.
 * Add with AI drafts entries and only needs an account's balance for "pay off…". Ask AI reads and reports, never writes.
 */
export const TOOLS_BY_CONVERSATION_TYPE: Record<ConversationType, readonly string[]> = {
  entry: ["list_accounts", SEARCH_TRANSACTIONS_TOOL, "get_transaction", "get_account_ledger", CREATE_DRAFT_ENTRY_TOOL],
  chat: [
    "list_accounts",
    SEARCH_TRANSACTIONS_TOOL,
    "get_transaction",
    "get_trial_balance",
    "get_income_statement",
    "get_balance_sheet",
    "get_account_ledger",
  ],
};

/** The accounting-mcp server's key in the MCP client; tools reach the agent as one toolset under this name. */
export const ACCOUNTING_SERVER = "accounting";

export const MAX_QUESTION_OPTIONS = 5;

/** Request context keys carried from the HTTP request into tool calls. */
export const REQUEST_CONTEXT_KEYS = {
  authorization: "authorization",
  correlationId: "correlationId",
  conversationType: "conversationType",
} as const;

export const AUTHORIZATION_HEADER = "authorization";

export const MCP_TOOLS_UNAVAILABLE = "accounting-mcp tools are unavailable";
