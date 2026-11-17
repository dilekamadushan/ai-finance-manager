import { Agent } from "@mastra/core/agent";
import { getTodayIsoDate } from "@spiich/shared";
import { buildInstructions } from "../prompts/buildInstructions.ts";
import { readConversationType } from "./readConversationType.ts";
import { AGENT_ID, AGENT_NAME, COUNTERPARTY_FINDER_ID } from "../constants.ts";
import { buildCounterpartyInstructions } from "../prompts/buildCounterpartyInstructions.ts";
import { counterpartySchema } from "../schemas/counterpartySchema.ts";
import { createStructuredCall } from "../../shared/llm/createStructuredCall.ts";
import { createClaimsVerifier } from "../../shared/verify/createClaimsVerifier.ts";
import type { AccountingAgentRuntime, RuntimeOptions } from "../types.ts";
import { askUserTool } from "../tools/askUserTool.ts";
import { suggestAccountsTool } from "../tools/suggestAccountsTool.ts";
import { calculateTool } from "../../shared/tools/calculateTool.ts";
import { ASK_USER_TOOL, LIST_ANOMALIES_TOOL, SUGGEST_ACCOUNTS_TOOL } from "../tools/constants.ts";
import { createListAnomaliesTool } from "../tools/createListAnomaliesTool.ts";
import { CALCULATE_TOOL } from "../../shared/tools/constants.ts";
import { selectToolsForConversationType } from "../tools/selectToolsForConversationType.ts";
import { createChatModel } from "../../../llm/createChatModel.ts";

/** The chat agent behind Add with AI and Ask AI: model, memory and its tools (accounting-mcp's come in shared). */
export const createAccountingAgentRuntime = ({
  config,
  logger,
  dbClient,
  toolLoader,
  memory,
  model,
  verifierModel,
}: RuntimeOptions): AccountingAgentRuntime => {
  const agentLogger = logger.child({ feature: "agent" });
  const listAnomaliesTool = createListAnomaliesTool(dbClient);
  const chatModel = model ?? createChatModel(config.llm);

  const agent = new Agent({
    id: AGENT_ID,
    name: AGENT_NAME,
    // Cached by Anthropic: tools and these instructions come first and rarely change.
    instructions: ({ requestContext }) => [
      {
        role: "system",
        content: buildInstructions({
          today: getTodayIsoDate(),
          conversationType: readConversationType(requestContext),
        }),
        providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } },
      },
    ],
    model: chatModel,
    memory,
    // accounting-mcp's tools load on first use
    tools: async ({ requestContext }) => {
      const conversationType = readConversationType(requestContext);
      const mcpTools = await toolLoader.loadTools();
      const ownTools = { [ASK_USER_TOOL]: askUserTool, [CALCULATE_TOOL]: calculateTool };

      // The form can't answer a question, so suggestions only read and suggest.
      if (conversationType === "suggestion") {
        return {
          [SUGGEST_ACCOUNTS_TOOL]: suggestAccountsTool,
          ...selectToolsForConversationType(mcpTools, conversationType),
        };
      }

      if (conversationType === "chat") {
        return {
          ...ownTools,
          [LIST_ANOMALIES_TOOL]: listAnomaliesTool,
          ...selectToolsForConversationType(mcpTools, conversationType),
        };
      }

      return { ...ownTools, ...selectToolsForConversationType(mcpTools, conversationType) };
    },
  });

  const findCounterparty = createStructuredCall({
    name: COUNTERPARTY_FINDER_ID,
    instructions: buildCounterpartyInstructions(),
    schema: counterpartySchema,
    model: chatModel,
  });

  const verifyClaims = createClaimsVerifier(verifierModel ?? chatModel);

  return { agent, findCounterparty, verifyClaims, memory, limits: config.agentLimits, logger: agentLogger };
};
