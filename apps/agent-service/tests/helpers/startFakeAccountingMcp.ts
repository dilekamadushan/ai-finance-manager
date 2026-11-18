import type { AddressInfo } from "node:net";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import express from "express";
import { z } from "zod";
import { buildEntry } from "./buildEntry.ts";
import type { FakeMcpOptions, RecordedToolCall } from "./types.ts";

const ACCOUNTS = [
  { id: "acc-5010", code: "5010", name: "Office rent", type: "expense", currency: "SEK", archived: false },
  { id: "acc-1930", code: "1930", name: "Business account", type: "asset", currency: "SEK", archived: false },
];

const buildTextResult = (data: Record<string, unknown>) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
  structuredContent: data,
});

/** accounting-mcp's tools with fixed answers; records every call with the headers it arrived with. */
export const startFakeAccountingMcp = async ({ failDraft = false }: FakeMcpOptions = {}) => {
  const calls: RecordedToolCall[] = [];
  const app = express();

  app.use(express.json());

  app.post("/mcp", async (request, response) => {
    const headers = {
      authorization: request.header("authorization"),
      accountingApiKey: request.header("x-accounting-api-key"),
      actingUserId: request.header("x-user-id"),
      correlationId: request.header("x-correlation-id"),
    };
    const server = new McpServer({ name: "fake-accounting-mcp", version: "1.0.0" });

    server.registerTool("list_accounts", { description: "List accounts" }, async () => {
      calls.push({ tool: "list_accounts", args: {}, headers });

      return buildTextResult({ accounts: ACCOUNTS });
    });

    server.registerTool(
      "search_transactions",
      { description: "Search transactions", inputSchema: { search: z.string().optional() } },
      async (args) => {
        calls.push({ tool: "search_transactions", args, headers });

        return buildTextResult({ items: [buildEntry({ status: "posted" })], total: 1, page: 1, pageSize: 20 });
      }
    );

    server.registerTool(
      "create_draft_entry",
      {
        description: "Create a draft",
        inputSchema: { description: z.string(), date: z.string(), lines: z.array(z.any()) },
      },
      async (args) => {
        calls.push({ tool: "create_draft_entry", args, headers });

        if (failDraft) return { isError: true, content: [{ type: "text" as const, text: "Account not found" }] };

        return buildTextResult(buildEntry({ description: args.description }));
      }
    );

    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });

    response.on("close", () => void transport.close());
    await server.connect(transport);
    await transport.handleRequest(request, response, request.body);
  });

  const listener = app.listen(0);

  await new Promise((resolve) => listener.once("listening", resolve));

  return {
    url: `http://127.0.0.1:${(listener.address() as AddressInfo).port}/mcp`,
    calls,
    close: () => new Promise((resolve) => listener.close(resolve)),
  };
};
