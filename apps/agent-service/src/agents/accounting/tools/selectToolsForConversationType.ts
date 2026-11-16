import type { ConversationType } from "@spiich/shared";
import { selectTools } from "../../shared/tools/selectTools.ts";
import { TOOLS_BY_CONVERSATION_TYPE } from "./constants.ts";
import type { McpTools } from "../../shared/tools/types.ts";

/** The accounting-mcp tools this conversation type may use; ask_user, calculate and memory are added by the runtime. */
export const selectToolsForConversationType = (tools: McpTools, conversationType: ConversationType): McpTools =>
  selectTools(tools, TOOLS_BY_CONVERSATION_TYPE[conversationType]);
