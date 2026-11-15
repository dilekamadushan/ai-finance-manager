import type { ConversationType } from "@spiich/shared";
import { ENTRY_ONLY_TOOLS } from "./constants.ts";
import type { McpTools } from "./types.ts";

/** An entry conversation gets every accounting tool; a chat gets the read-only ones. */
export const selectToolsForType = (tools: McpTools, conversationType: ConversationType): McpTools => {
  if (conversationType === "entry") return tools;

  return Object.fromEntries(Object.entries(tools).filter(([name]) => !ENTRY_ONLY_TOOLS.includes(name)));
};
