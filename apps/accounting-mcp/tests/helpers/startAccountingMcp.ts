import type { AddressInfo } from "node:net";
import { pino } from "pino";
import { createApp } from "../../src/app/createApp.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../../accounting-api/tests/helpers/constants.ts";

/** The real accounting-mcp app on a random port, calling accounting-api at `accountingApiUrl`. */
export const startAccountingMcp = async (accountingApiUrl: string) => {
  const config = loadConfig({ ACCOUNTING_API_URL: accountingApiUrl, ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY });
  const server = createApp({ config, logger: pino({ level: "silent" }) }).listen(0);

  await new Promise((resolve) => server.once("listening", resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};
