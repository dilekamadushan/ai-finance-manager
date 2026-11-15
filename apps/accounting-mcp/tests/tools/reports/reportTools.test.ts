import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountingApiError } from "../../../src/clients/AccountingApiError.ts";
import { buildAccountLedger, buildIncomeStatement, buildTrialBalance } from "../../helpers/buildReports.ts";
import { connectTestClient } from "../../helpers/connectTestClient.ts";
import { createFakeApiClient } from "../../helpers/createFakeApiClient.ts";
import { readToolText } from "../../helpers/readToolText.ts";
import type { TestClient } from "../../helpers/types.ts";

const ACCOUNT_ID = "3f0c1a2b-4d5e-4f60-8a7b-9c0d1e2f3a4b";

let connection: TestClient;

afterEach(async () => {
  await connection.close();
});

describe("report tools", () => {
  it("get_income_statement passes the period and returns the totals the API computed", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const result = await connection.client.callTool({
      name: "get_income_statement",
      arguments: { from: "2026-01-01", to: "2026-11-15" },
    });

    expect(apiClient.getIncomeStatement).toHaveBeenCalledWith({ from: "2026-01-01", to: "2026-11-15" });
    expect(result.structuredContent).toEqual(buildIncomeStatement());
    expect(readToolText(result)).toMatch(/^Income statement 2026-01-01 to 2026-11-15: .*net income -12000.0000 SEK\./);
  });

  it("get_trial_balance and get_balance_sheet report one day, today when it is left out", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const trialBalance = await connection.client.callTool({ name: "get_trial_balance", arguments: {} });
    const balanceSheet = await connection.client.callTool({
      name: "get_balance_sheet",
      arguments: { asOf: "2026-06-30" },
    });

    expect(apiClient.getTrialBalance).toHaveBeenCalledWith({});
    expect(apiClient.getBalanceSheet).toHaveBeenCalledWith({ asOf: "2026-06-30" });
    expect(trialBalance.structuredContent).toEqual(buildTrialBalance());
    expect(readToolText(balanceSheet)).toMatch(/^Balance sheet on 2026-11-15: assets /);
  });

  it("get_account_ledger asks for the account's lines and reports its balances", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const result = await connection.client.callTool({
      name: "get_account_ledger",
      arguments: { accountId: ACCOUNT_ID, from: "2026-11-01", pageSize: 10 },
    });

    expect(apiClient.getAccountLedger).toHaveBeenCalledWith(ACCOUNT_ID, { from: "2026-11-01", pageSize: 10 });
    expect(result.structuredContent).toEqual(buildAccountLedger());
    expect(readToolText(result)).toMatch(/^1930 Business account: opening 0.0000, closing -12000.0000 SEK; 1 lines\./);
  });

  it("turns an API refusal into a tool error with the API's message", async () => {
    connection = await connectTestClient(
      createFakeApiClient({
        getAccountLedger: vi.fn(async () => {
          throw new AccountingApiError({ status: 404, message: "Account not found" });
        }),
      })
    );

    const result = await connection.client.callTool({
      name: "get_account_ledger",
      arguments: { accountId: ACCOUNT_ID },
    });

    expect(result.isError).toBe(true);
    expect(readToolText(result)).toContain("Account not found");
  });
});
