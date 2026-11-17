import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SERVICE_NAME, SERVICE_VERSION } from "../config/constants.ts";
import { ACCOUNT_TOOLS } from "../tools/accounts/accountTools.ts";
import { RECURRING_TOOLS } from "../tools/recurring/recurringTools.ts";
import { REPORT_TOOLS } from "../tools/reports/reportTools.ts";
import { TRANSACTION_TOOLS } from "../tools/transactions/transactionTools.ts";
import type { McpServerDependencies } from "./types.ts";

/** Read and draft tools only: no tool can post, reverse or change accounts. */
const TOOLS = [...ACCOUNT_TOOLS, ...TRANSACTION_TOOLS, ...REPORT_TOOLS, ...RECURRING_TOOLS];

export const createMcpServer = (dependencies: McpServerDependencies) => {
  const server = new McpServer({ name: SERVICE_NAME, version: SERVICE_VERSION });

  TOOLS.forEach((registerTool) => registerTool(server, dependencies));

  return server;
};
