import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Logger } from "@spiich/logger";
import type { AccountingApiClient } from "@spiich/accounting-client";

export type ToolDependencies = { apiClient: AccountingApiClient; logger: Logger };

export type RegisterTool = (server: McpServer, dependencies: ToolDependencies) => void;

export type ToolRun = { toolName: string; logger: Logger };
