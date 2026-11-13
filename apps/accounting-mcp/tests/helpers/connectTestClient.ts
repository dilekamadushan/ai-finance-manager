import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { pino } from "pino";
import type { AccountingApiClient } from "../../src/clients/types.ts";
import { createMcpServer } from "../../src/mcp/createMcpServer.ts";
import type { TestClient } from "./types.ts";

/** A real MCP client connected in memory to our server, which talks to the given (fake) accounting-api client. */
export const connectTestClient = async (apiClient: AccountingApiClient): Promise<TestClient> => {
  const server = createMcpServer({ apiClient, logger: pino({ level: "silent" }) });
  const client = new Client({ name: "accounting-mcp-tests", version: "1.0.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  await server.connect(serverTransport);
  await client.connect(clientTransport);

  return {
    client,
    close: async () => {
      await client.close();
      await server.close();
    },
  };
};
