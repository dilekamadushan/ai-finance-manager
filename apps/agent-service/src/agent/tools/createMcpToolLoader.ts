import { addCorrelationIdHeader, CORRELATION_ID_HEADER } from "@spiich/logger";
import type { RequestContext } from "@mastra/core/request-context";
import { MCPClient } from "@mastra/mcp";
import { ACCOUNTING_SERVER, AUTHORIZATION_HEADER, MCP_TOOLS_UNAVAILABLE, REQUEST_CONTEXT_KEYS } from "./constants.ts";
import type { McpToolLoaderOptions, McpTools } from "./types.ts";

const forwardRequestHeaders = (url: string | URL, init: RequestInit = {}, requestContext?: RequestContext | null) => {
  const headers = new Headers(addCorrelationIdHeader(Object.fromEntries(new Headers(init.headers))));
  const authorization = requestContext?.get(REQUEST_CONTEXT_KEYS.authorization);
  const correlationId = requestContext?.get(REQUEST_CONTEXT_KEYS.correlationId);

  if (typeof authorization === "string") headers.set(AUTHORIZATION_HEADER, authorization);

  if (typeof correlationId === "string") headers.set(CORRELATION_ID_HEADER, correlationId);

  return fetch(url, { ...init, headers });
};

// Throws when accounting-mcp is unreachable, so the failure isn't cached and the next reply tries again.
const readAccountingTools = async (client: MCPClient): Promise<McpTools> => {
  const toolsets = await client.listToolsets();
  const tools = toolsets[ACCOUNTING_SERVER];

  if (!tools) throw new Error(MCP_TOOLS_UNAVAILABLE);

  return tools;
};

export const createMcpToolLoader = ({ url, timeoutMs, logger }: McpToolLoaderOptions) => {
  const client = new MCPClient({
    id: "accounting-mcp",
    timeout: timeoutMs,
    registerProcessHooks: false,
    servers: { [ACCOUNTING_SERVER]: { url: new URL(url), timeout: timeoutMs, fetch: forwardRequestHeaders } },
  });
  let loading: Promise<McpTools> | null = null;

  return {
    loadTools: () => {
      if (!loading) {
        loading = readAccountingTools(client).catch((error: unknown) => {
          loading = null;
          logger.warn({ err: error, url }, "could not load accounting-mcp tools");

          throw error;
        });
      }

      return loading;
    },
    close: () => client.disconnect(),
  };
};
