import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { type Request, type Response, Router } from "express";
import { createAccountingApiClient } from "@spiich/accounting-client";
import { ACCOUNTING_API_KEY_HEADER } from "@spiich/shared";
import { createMcpServer } from "../mcp/createMcpServer.ts";
import { JSON_RPC_SERVER_ERROR, METHOD_NOT_ALLOWED_STATUS } from "./constants.ts";
import type { McpRouterDependencies } from "./types.ts";

// Stateless server: no sessions, so the GET stream and session DELETE of Streamable HTTP don't apply.
const rejectMethod = (_request: Request, response: Response) => {
  response
    .status(METHOD_NOT_ALLOWED_STATUS)
    .set("allow", "POST")
    .json({ jsonrpc: "2.0", error: { code: JSON_RPC_SERVER_ERROR, message: "Method not allowed." }, id: null });
};

/**
 * One MCP server per request, acting as the caller: agent-service (its key, checked by the auth middleware, and the user
 * it acts for) calls accounting-api with the key; an outside MCP client's own Authorization header is forwarded as it is.
 */
export const createMcpRouter = ({ config, logger }: McpRouterDependencies) => {
  const router = Router();
  const mcpLogger = logger.child({ feature: "mcp" });
  const clientLogger = logger.child({ feature: "accounting-api-client" });

  router.post("/", async (request, response) => {
    const hasAccountingApiKey = request.header(ACCOUNTING_API_KEY_HEADER) !== undefined;
    const apiClient = createAccountingApiClient({
      ...config.accountingApi,
      logger: clientLogger,
      authorization: request.header("authorization"),
      accountingApiCredentials: hasAccountingApiKey
        ? { apiKey: config.accountingApiKey, userId: request.userId }
        : undefined,
    });
    const server = createMcpServer({ apiClient, logger: mcpLogger });
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

    response.on("close", () => {
      void transport.close();
      void server.close();
    });

    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  });

  router.get("/", rejectMethod);
  router.delete("/", rejectMethod);

  return router;
};
