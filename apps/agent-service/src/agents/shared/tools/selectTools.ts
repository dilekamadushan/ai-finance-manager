import type { McpTools } from "./types.ts";

/** Only the allowlisted tools; one missing from the list (e.g. a new accounting-mcp tool) never reaches the agent. */
export const selectTools = (tools: McpTools, allowedToolNames: readonly string[]): McpTools =>
  Object.fromEntries(Object.entries(tools).filter(([toolName]) => allowedToolNames.includes(toolName)));
