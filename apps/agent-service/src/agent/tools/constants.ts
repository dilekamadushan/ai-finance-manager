export const ASK_USER_TOOL = "ask_user";

export const CREATE_DRAFT_ENTRY_TOOL = "create_draft_entry";

export const SEARCH_TRANSACTIONS_TOOL = "search_transactions";

/** Tools only "Add with AI" gets; the chat answers questions and never writes. */
export const ENTRY_ONLY_TOOLS: readonly string[] = [CREATE_DRAFT_ENTRY_TOOL];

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
