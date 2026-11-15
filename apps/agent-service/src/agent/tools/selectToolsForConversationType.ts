import type { ConversationType } from "@spiich/shared";
import { TOOLS_BY_CONVERSATION_TYPE } from "./constants.ts";
import type { McpTools } from "./types.ts";

/** Only the accounting-mcp tools this conversation type is allowed; ask_user, calculate and memory are added by the runtime. */
export const selectToolsForConversationType = (tools: McpTools, conversationType: ConversationType): McpTools => {
  const allowedToolNames = TOOLS_BY_CONVERSATION_TYPE[conversationType];

  return Object.fromEntries(Object.entries(tools).filter(([toolName]) => allowedToolNames.includes(toolName)));
};
