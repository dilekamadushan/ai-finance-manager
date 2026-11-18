import { loadConfig } from "../../src/config/loadConfig.ts";
import { createChatModel } from "../../src/llm/createChatModel.ts";
import { TEST_DATABASE_URL, UNUSED_ACCOUNTING_API_URL } from "./constants.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../../accounting-api/tests/helpers/constants.ts";

/** Real Claude as agent-service configures it (ANTHROPIC_API_KEY from the environment), with its limits. */
export const createRealChatModel = () => {
  const config = loadConfig({
    ...process.env,
    DATABASE_URL: TEST_DATABASE_URL,
    ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY,
    ACCOUNTING_MCP_URL: UNUSED_ACCOUNTING_API_URL,
    ACCOUNTING_API_URL: UNUSED_ACCOUNTING_API_URL,
  });

  return { model: createChatModel(config.llm), limits: config.agentLimits };
};
