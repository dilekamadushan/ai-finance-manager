import { addCorrelationIdHeader, CORRELATION_ID_HEADER } from "@spiich/logger";
import { ACTING_USER_ID_HEADER, SERVICE_API_KEY_HEADER } from "@spiich/shared";
import type { RequestContext } from "@mastra/core/request-context";
import { MCPClient } from "@mastra/mcp";
import { McpToolsUnavailableError } from "../../../errors/McpToolsUnavailableError.ts";
import { ACCOUNTING_SERVER, REQUEST_CONTEXT_KEYS } from "./constants.ts";
import type { McpToolLoaderOptions, McpTools } from "./types.ts";

/** Every call to accounting-mcp: its correlation id, and on a tool call the service key and the user it acts for. */
const createServiceFetch =
  (serviceApiKey: string) =>
  (url: string | URL, init: RequestInit = {}, requestContext?: RequestContext | null) => {
    const headers = new Headers(addCorrelationIdHeader(Object.fromEntries(new Headers(init.headers))));
    const userId = requestContext?.get(REQUEST_CONTEXT_KEYS.userId);
    const correlationId = requestContext?.get(REQUEST_CONTEXT_KEYS.correlationId);

    // Only a tool call acts for a user; loading the tool list happens once, for nobody, and reads no records.
    if (typeof userId === "string") {
      headers.set(SERVICE_API_KEY_HEADER, serviceApiKey);
      headers.set(ACTING_USER_ID_HEADER, userId);
    }

    if (typeof correlationId === "string") headers.set(CORRELATION_ID_HEADER, correlationId);

    return fetch(url, { ...init, headers });
  };

// Mastra skips a server it can't reach, so a missing toolset means accounting-mcp is down.
const readAccountingTools = async (client: MCPClient, url: string): Promise<McpTools> => {
  const toolsets = await client.listToolsets();
  const accountingTools = toolsets[ACCOUNTING_SERVER];

  if (!accountingTools) throw new McpToolsUnavailableError(url);

  return accountingTools;
};

/** Loads accounting-mcp's tools once and keeps them; a failed load isn't kept, so the next reply tries again. */
export const createMcpToolLoader = ({ url, timeoutMs, serviceApiKey }: McpToolLoaderOptions) => {
  const client = new MCPClient({
    id: "accounting-mcp",
    timeout: timeoutMs,
    registerProcessHooks: false,
    servers: {
      [ACCOUNTING_SERVER]: { url: new URL(url), timeout: timeoutMs, fetch: createServiceFetch(serviceApiKey) },
    },
  });
  let loading: Promise<McpTools> | null = null;

  return {
    loadTools: () => {
      if (!loading) {
        // Not logged here: the failed reply is logged once, in handleReplyError.
        loading = readAccountingTools(client, url).catch((error: unknown) => {
          loading = null;

          throw error instanceof McpToolsUnavailableError ? error : new McpToolsUnavailableError(url, error);
        });
      }

      return loading;
    },
    close: () => client.disconnect(),
  };
};
