import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";

/** A one-line summary for people and models, plus the full data as JSON (also as structured content). */
export const buildToolResult = (summary: string, data: Record<string, unknown>): CallToolResult => ({
  content: [{ type: "text", text: `${summary}\n\n${JSON.stringify(data, null, 2)}` }],
  structuredContent: data,
});
