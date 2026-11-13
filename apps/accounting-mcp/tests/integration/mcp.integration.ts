import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { DEMO_AUTH_TOKEN } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RENT_DRAFT } from "../helpers/constants.ts";
import { readToolText } from "../helpers/readToolText.ts";
import { startFakeAccountingApi } from "../helpers/startFakeAccountingApi.ts";
import { startAccountingMcp } from "../helpers/startAccountingMcp.ts";

const TOKEN = `Bearer ${DEMO_AUTH_TOKEN}`;
const CORRELATION_ID = "mcp-integration-0001";

let accountingApi: Awaited<ReturnType<typeof startFakeAccountingApi>>;
let accountingMcp: Awaited<ReturnType<typeof startAccountingMcp>>;
let client: Client;

beforeAll(async () => {
  accountingApi = await startFakeAccountingApi();
  accountingMcp = await startAccountingMcp(accountingApi.baseUrl);
  client = new Client({ name: "integration-test", version: "1.0.0" });

  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${accountingMcp.url}/mcp`), {
      requestInit: { headers: { authorization: TOKEN, "x-correlation-id": CORRELATION_ID } },
    })
  );
});

afterAll(async () => {
  await client.close();
  await accountingMcp.close();
  await accountingApi.close();
});

describe("accounting-mcp over Streamable HTTP", () => {
  it("lists its tools to a real MCP client", async () => {
    const { tools } = await client.listTools();

    expect(tools.map((tool) => tool.name)).toContain("create_draft_entry");
  });

  it("calls accounting-api as the caller, with the same correlation id and an Idempotency-Key", async () => {
    const result = await client.callTool({ name: "create_draft_entry", arguments: RENT_DRAFT });
    const draftRequest = accountingApi.requests.find((request) => request.path === "/api/entries/drafts")!;

    expect(readToolText(result)).toMatch(/^Saved draft JE-1018/);
    expect(draftRequest.headers.authorization).toBe(TOKEN);
    expect(draftRequest.headers["x-correlation-id"]).toBe(CORRELATION_ID);
    expect(draftRequest.headers["idempotency-key"]).toMatch(/^[0-9a-f-]{36}$/);
    expect(draftRequest.body).toMatchObject({ description: "Office rent, December" });
  });

  it("answers 405 to GET, since the server keeps no sessions", async () => {
    const response = await fetch(`${accountingMcp.url}/mcp`);

    expect(response.status).toBe(405);
  });
});

describe("authorization", () => {
  it("refuses a token it can't read before any tool runs", async () => {
    const response = await fetch(`${accountingMcp.url}/mcp`, {
      method: "POST",
      headers: { authorization: "Bearer not-a-jwt", "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });

    expect(response.status).toBe(401);
  });
});

describe("GET /health", () => {
  it("is healthy while accounting-api answers", async () => {
    const response = await fetch(`${accountingMcp.url}/health`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok", accountingApi: true });
  });

  it("answers 503 when accounting-api is down", async () => {
    const orphan = await startAccountingMcp("http://127.0.0.1:1");
    const response = await fetch(`${orphan.url}/health`);

    await orphan.close();

    expect(response.status).toBe(503);
  });
});
