import { randomUUID } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Account, JournalEntry, JournalEntryPage } from "@spiich/shared";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startAccountingApi } from "../../../accounting-api/tests/helpers/startAccountingApi.ts";
import { readToolText } from "../helpers/readToolText.ts";
import { startAccountingMcp } from "../helpers/startAccountingMcp.ts";

// Real accounting-mcp → real accounting-api → accounting_test (seeded), all started in this process.
let accountingApi: Awaited<ReturnType<typeof startAccountingApi>>;
let accountingMcp: Awaited<ReturnType<typeof startAccountingMcp>>;
let client: Client;
let accounts: Account[];

const findAccountId = (code: string) => accounts.find((account) => account.code === code)!.id;

beforeAll(async () => {
  accountingApi = await startAccountingApi();
  accountingMcp = await startAccountingMcp(accountingApi.url);
  client = new Client({ name: "integration-test", version: "1.0.0" });

  await client.connect(new StreamableHTTPClientTransport(new URL(`${accountingMcp.url}/mcp`)));

  const result = await client.callTool({ name: "list_accounts", arguments: {} });

  accounts = (result.structuredContent as { accounts: Account[] }).accounts;
});

afterAll(async () => {
  await client.close();
  await accountingMcp.close();
  await accountingApi.close();
});

describe("accounting-mcp with the real accounting-api", () => {
  it("lists the demo chart of accounts", () => {
    expect(accounts.map((account) => account.code)).toEqual(expect.arrayContaining(["1930", "5010"]));
  });

  it("creates a draft that accounting-api stores, finds it and reads it back", async () => {
    const description = `MCP integration rent ${randomUUID()}`;
    const created = await client.callTool({
      name: "create_draft_entry",
      arguments: {
        date: "2026-11-13",
        description,
        lines: [
          { accountId: findAccountId("5010"), side: "debit", amount: "900" },
          { accountId: findAccountId("1930"), side: "credit", amount: "900" },
        ],
      },
    });
    const draft = created.structuredContent as JournalEntry;

    expect(draft).toMatchObject({ status: "draft", total: "900.0000", postedAt: null });

    const search = await client.callTool({ name: "search_transactions", arguments: { search: description } });
    const page = search.structuredContent as JournalEntryPage;

    expect(page.items.map((entry) => entry.id)).toEqual([draft.id]);

    const fetched = await client.callTool({ name: "get_transaction", arguments: { entryId: draft.id } });

    expect((fetched.structuredContent as JournalEntry).description).toBe(description);
  });

  it("passes accounting-api's refusal back to the model", async () => {
    const result = await client.callTool({
      name: "create_draft_entry",
      arguments: {
        date: "2026-11-13",
        description: "MCP integration unknown account",
        lines: [
          { accountId: randomUUID(), side: "debit", amount: "1" },
          { accountId: findAccountId("1930"), side: "credit", amount: "1" },
        ],
      },
    });

    expect(result.isError).toBe(true);
    expect(readToolText(result)).toMatch(/reference /);
  });
});
