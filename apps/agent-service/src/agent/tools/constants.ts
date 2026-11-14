export const ASK_USER_TOOL = "ask_user";

export const CREATE_DRAFT_ENTRY_TOOL = "create_draft_entry";

/** The accounting-mcp server's key in the MCP client; tools reach the agent as one toolset under this name. */
export const ACCOUNTING_SERVER = "accounting";

export const MAX_QUESTION_OPTIONS = 5;

/** Request context keys carried from the HTTP request into tool calls. */
export const REQUEST_CONTEXT_KEYS = { authorization: "authorization", correlationId: "correlationId" } as const;

export const AUTHORIZATION_HEADER = "authorization";

export const MCP_TOOLS_UNAVAILABLE = "accounting-mcp tools are unavailable";
