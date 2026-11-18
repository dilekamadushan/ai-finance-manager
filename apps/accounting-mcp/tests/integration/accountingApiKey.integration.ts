import { randomInt } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Account } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { TEST_ACCOUNTING_API_KEY } from "../../../accounting-api/tests/helpers/constants.ts";
import { createTestContext } from "../../../accounting-api/tests/helpers/createTestContext.ts";
import { startAccountingApi } from "../../../accounting-api/tests/helpers/startAccountingApi.ts";
import type { TestContext } from "../../../accounting-api/tests/helpers/types.ts";
import { startAccountingMcp } from "../helpers/startAccountingMcp.ts";

// Who accounting-mcp acts for: the user agent-service names with the accounting API key, and never one a caller just names.
let accountingApi: Awaited<ReturnType<typeof startAccountingApi>>;
let accountingMcp: Awaited<ReturnType<typeof startAccountingMcp>>;
let testUser: TestContext;
let testAccountCode: string;

const listAccountCodes = async (headers: Record<string, string>) => {
  const client = new Client({ name: "service-key-test", version: "1.0.0" });

  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${accountingMcp.url}/mcp`), { requestInit: { headers } })
  );

  const result = await client.callTool({ name: "list_accounts", arguments: {} });

  await client.close();

  return (result.structuredContent as { accounts: Account[] }).accounts.map((account) => account.code);
};

beforeAll(async () => {
  accountingApi = await startAccountingApi();
  accountingMcp = await startAccountingMcp(accountingApi.url);
  testUser = await createTestContext();
  testAccountCode = String(randomInt(100_000, 999_999));

  await testUser.api.post("/api/accounts").send({ code: testAccountCode, name: "Test user's bank", type: "asset" });
});

afterAll(async () => {
  await testUser.close();
  await accountingMcp.close();
  await accountingApi.close();
});

describe("accounting-mcp acting for a user", () => {
  it("acts for the user agent-service names with the accounting API key", async () => {
    const accountCodes = await listAccountCodes({
      "x-accounting-api-key": TEST_ACCOUNTING_API_KEY,
      "x-user-id": testUser.userId,
    });

    expect(accountCodes).toContain(testAccountCode);
    expect(accountCodes).not.toContain("1930");
  });

  it("ignores a user named without the key: an outside caller can't act for someone else", async () => {
    const accountCodes = await listAccountCodes({ "x-user-id": testUser.userId });

    expect(accountCodes).not.toContain(testAccountCode);
    expect(accountCodes).toContain("1930");
  });

  it("refuses a wrong key", async () => {
    const response = await fetch(`${accountingMcp.url}/mcp`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "x-accounting-api-key": "not-the-service-key-not-the-service-key",
        "x-user-id": testUser.userId,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });

    expect(response.status).toBe(401);
  });
});
