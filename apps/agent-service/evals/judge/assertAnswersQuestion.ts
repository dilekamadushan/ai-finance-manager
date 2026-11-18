import { expect } from "vitest";
import { createStructuredCall } from "../../src/agents/shared/llm/createStructuredCall.ts";
import { loadConfig } from "../../src/config/loadConfig.ts";
import { createChatModel } from "../../src/llm/createChatModel.ts";
import { TEST_DATABASE_URL, UNUSED_ACCOUNTING_API_URL } from "../../tests/helpers/constants.ts";
import { EVAL_JUDGE_ID } from "../constants.ts";
import { judgementSchema } from "./judgementSchema.ts";
import { JUDGE_INSTRUCTIONS } from "./judgeInstructions.ts";
import type { AgentTurn } from "../types.ts";
import { TEST_ACCOUNTING_API_KEY } from "../../../accounting-api/tests/helpers/constants.ts";

const config = loadConfig({
  ...process.env,
  DATABASE_URL: TEST_DATABASE_URL,
  ACCOUNTING_API_KEY: TEST_ACCOUNTING_API_KEY,
  ACCOUNTING_MCP_URL: UNUSED_ACCOUNTING_API_URL,
  ACCOUNTING_API_URL: UNUSED_ACCOUNTING_API_URL,
});

const judgeReply = createStructuredCall({
  name: EVAL_JUDGE_ID,
  instructions: JUDGE_INSTRUCTIONS,
  schema: judgementSchema,
  model: createChatModel(config.llm),
});

/** An LLM judge: does the reply answer what was asked? Responsiveness only; the other checks cover the facts. */
export const assertAnswersQuestion = async (question: string, turn: AgentTurn) => {
  const judgement = await judgeReply(`Question: ${question}\n\nReply: ${turn.text}`, {
    limits: config.agentLimits,
    abortSignal: AbortSignal.timeout(config.agentLimits.timeoutMs),
  });

  expect(judgement.answersTheQuestion, `${judgement.reasoning}\n${turn.log}`).toBe(true);
};
