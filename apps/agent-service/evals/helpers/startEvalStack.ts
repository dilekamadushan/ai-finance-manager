import type { Account } from "@spiich/shared";
import { startAccountingApi } from "../../../accounting-api/tests/helpers/startAccountingApi.ts";
import { startAccountingMcp } from "../../../accounting-mcp/tests/helpers/startAccountingMcp.ts";
import { startRealAgentService } from "../../tests/helpers/startRealAgentService.ts";
import type { EvalStack } from "../types.ts";

/** Real Claude → real accounting-mcp → real accounting-api, on the seeded demo data in accounting_test. */
export const startEvalStack = async (): Promise<EvalStack> => {
  const accountingApi = await startAccountingApi();
  const accountingMcp = await startAccountingMcp(accountingApi.url);
  const agent = await startRealAgentService(`${accountingMcp.url}/mcp`, accountingApi.url);
  const accountsResponse = await fetch(`${accountingApi.url}/api/accounts`);
  const accounts = (await accountsResponse.json()) as Account[];

  return {
    agentUrl: agent.url,
    accountingApiUrl: accountingApi.url,
    accountsById: new Map(accounts.map((account) => [account.id, account])),
    close: async () => {
      await agent.close();
      await accountingMcp.close();
      await accountingApi.close();
    },
  };
};
