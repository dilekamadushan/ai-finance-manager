import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountingApiError } from "@spiich/accounting-client";
import { buildEntry } from "../helpers/buildEntry.ts";
import { connectTestClient } from "../helpers/connectTestClient.ts";
import { ENTRY_ID } from "../helpers/constants.ts";
import { createFakeApiClient } from "../helpers/createFakeApiClient.ts";
import { readToolText } from "../helpers/readToolText.ts";
import type { TestClient } from "../helpers/types.ts";

let connection: TestClient;

afterEach(async () => {
  await connection.close();
});

describe("list_accounts", () => {
  it("returns the chart of accounts as structured content and a summary", async () => {
    const account = {
      id: "a1",
      code: "1930",
      name: "Business account",
      type: "asset" as const,
      parentId: null,
      currency: "SEK" as const,
      archived: false,

      hasEntries: false,
    };

    connection = await connectTestClient(createFakeApiClient({ listAccounts: vi.fn(async () => [account]) }));

    const result = await connection.client.callTool({ name: "list_accounts", arguments: {} });

    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ accounts: [account] });
    expect(readToolText(result)).toMatch(/^1 accounts\./);
  });
});

describe("search_transactions", () => {
  it("passes the search to accounting-api and reports how many matched", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const result = await connection.client.callTool({
      name: "search_transactions",
      arguments: { search: "rent", status: "posted", pageSize: 10 },
    });

    expect(apiClient.searchEntries).toHaveBeenCalledWith({ search: "rent", status: "posted", pageSize: 10 });
    expect(readToolText(result)).toMatch(/^1 entries found; showing 1 \(page 1\)\./);
  });

  it("rejects an unknown status before calling accounting-api", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const result = await connection.client.callTool({ name: "search_transactions", arguments: { status: "flagged" } });

    expect(result.isError).toBe(true);
    expect(apiClient.searchEntries).not.toHaveBeenCalled();
  });
});

describe("get_transaction", () => {
  it("returns one entry", async () => {
    connection = await connectTestClient(createFakeApiClient());

    const result = await connection.client.callTool({ name: "get_transaction", arguments: { entryId: ENTRY_ID } });

    expect(result.structuredContent).toMatchObject({ id: ENTRY_ID, number: "JE-1018" });
    expect(readToolText(result)).toMatch(/^JE-1018: Office rent, December \(draft\)\./);
  });

  it("passes accounting-api's 404 on as a tool error", async () => {
    const notFound = new AccountingApiError({ status: 404, message: "Journal entry not found", correlationId: "c-1" });

    connection = await connectTestClient(
      createFakeApiClient({ getEntry: vi.fn(async () => Promise.reject(notFound)) })
    );

    const result = await connection.client.callTool({ name: "get_transaction", arguments: { entryId: ENTRY_ID } });

    expect(result.isError).toBe(true);
    expect(readToolText(result)).toBe("Journal entry not found\n(reference c-1)");
  });

  it("hides unexpected failures behind a generic message", async () => {
    const crash = new TypeError("cannot read secret of undefined");

    connection = await connectTestClient(createFakeApiClient({ getEntry: vi.fn(async () => Promise.reject(crash)) }));

    const result = await connection.client.callTool({ name: "get_transaction", arguments: { entryId: ENTRY_ID } });

    expect(result.isError).toBe(true);
    expect(readToolText(result)).not.toContain("secret");
  });
});

describe("tool results", () => {
  it("include the full data as JSON for clients that only read text", async () => {
    connection = await connectTestClient(createFakeApiClient({ getEntry: vi.fn(async () => buildEntry()) }));

    const result = await connection.client.callTool({ name: "get_transaction", arguments: { entryId: ENTRY_ID } });
    const json = readToolText(result).split("\n\n")[1]!;

    expect(JSON.parse(json)).toMatchObject({ id: ENTRY_ID, total: "12000.0000" });
  });
});
