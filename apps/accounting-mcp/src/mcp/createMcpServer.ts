import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SERVICE_NAME, SERVICE_VERSION } from "../config/constants.ts";
import { registerCreateDraftEntryTool } from "../tools/registerCreateDraftEntryTool.ts";
import { registerGetTransactionTool } from "../tools/registerGetTransactionTool.ts";
import { registerListAccountsTool } from "../tools/registerListAccountsTool.ts";
import { registerSearchTransactionsTool } from "../tools/registerSearchTransactionsTool.ts";
import type { McpServerDependencies } from "./types.ts";

const TOOLS = [
  registerListAccountsTool,
  registerSearchTransactionsTool,
  registerGetTransactionTool,
  registerCreateDraftEntryTool,
];

/** Read and draft tools only: no tool can post, reverse or change accounts. */
export const createMcpServer = (dependencies: McpServerDependencies) => {
  const server = new McpServer({ name: SERVICE_NAME, version: SERVICE_VERSION });

  TOOLS.forEach((registerTool) => registerTool(server, dependencies));

  return server;
};
