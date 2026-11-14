import type { Logger } from "@spiich/logger";
import type { MCPClient } from "@mastra/mcp";

export type McpToolLoaderOptions = { url: string; timeoutMs: number; logger: Logger };

export type McpTools = Awaited<ReturnType<MCPClient["listToolsets"]>>[string];
