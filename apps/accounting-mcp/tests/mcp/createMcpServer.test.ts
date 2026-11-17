import { afterEach, describe, expect, it } from "vitest";
import { connectTestClient } from "../helpers/connectTestClient.ts";
import { createFakeApiClient } from "../helpers/createFakeApiClient.ts";
import type { TestClient } from "../helpers/types.ts";

let connection: TestClient;

afterEach(async () => {
  await connection.close();
});

describe("createMcpServer", () => {
  it("offers read and draft tools only, with nothing that posts", async () => {
    connection = await connectTestClient(createFakeApiClient());

    const { tools } = await connection.client.listTools();
    const names = tools.map((tool) => tool.name).sort();

    expect(names).toEqual([
      "create_draft_entry",
      "get_account_ledger",
      "get_balance_sheet",
      "get_income_statement",
      "get_transaction",
      "get_trial_balance",
      "list_accounts",
      "list_recurring_transactions",
      "search_transactions",
    ]);

    expect(names.some((name) => /post|reverse|delete|archive/.test(name))).toBe(false);
  });

  it("marks the read tools as read-only for clients", async () => {
    connection = await connectTestClient(createFakeApiClient());

    const { tools } = await connection.client.listTools();
    const readOnly = tools.filter((tool) => tool.annotations?.readOnlyHint).map((tool) => tool.name);

    expect(readOnly.sort()).toEqual([
      "get_account_ledger",
      "get_balance_sheet",
      "get_income_statement",
      "get_transaction",
      "get_trial_balance",
      "list_accounts",
      "list_recurring_transactions",
      "search_transactions",
    ]);
  });
});
