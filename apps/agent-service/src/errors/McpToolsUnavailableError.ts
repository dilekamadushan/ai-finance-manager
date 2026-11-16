import { MCP_TOOLS_UNAVAILABLE } from "../agents/shared/tools/constants.ts";

/** accounting-mcp couldn't be reached for its tools, so no reply can run; the next reply tries again. */
export class McpToolsUnavailableError extends Error {
  readonly url: string;

  constructor(url: string, cause?: unknown) {
    super(MCP_TOOLS_UNAVAILABLE, { cause });
    this.name = "McpToolsUnavailableError";
    this.url = url;
  }
}
