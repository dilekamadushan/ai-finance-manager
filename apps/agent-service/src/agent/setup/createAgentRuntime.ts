import { Agent } from "@mastra/core/agent";
import { PostgresStore } from "@mastra/pg";
import { getTodayIsoDate } from "../getTodayIsoDate.ts";
import { buildInstructions } from "../prompts/buildInstructions.ts";
import { createAgentMemory } from "./createAgentMemory.ts";
import { readConversationType } from "./readConversationType.ts";
import { AGENT_ID, AGENT_NAME } from "../constants.ts";
import type { AgentRuntime, RuntimeOptions } from "../types.ts";
import { askUserTool } from "../tools/askUserTool.ts";
import { calculateTool } from "../tools/calculateTool.ts";
import { ASK_USER_TOOL, CALCULATE_TOOL } from "../tools/constants.ts";
import { createMcpToolLoader } from "../tools/createMcpToolLoader.ts";
import { selectToolsForConversationType } from "../tools/selectToolsForConversationType.ts";
import { createChatModel } from "../../llm/createChatModel.ts";

// Wires model and db memmory
export const createAgentRuntime = ({ config, logger, model, storage }: RuntimeOptions): AgentRuntime => {
  const memory = createAgentMemory(
    storage ?? new PostgresStore({ id: "agent-storage", connectionString: config.databaseUrl })
  );
  const agentLogger = logger.child({ feature: "agent" });
  const toolLoader = createMcpToolLoader(config.accountingMcp);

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
    model: model ?? createChatModel(config.llm),
    memory,
    // accounting-mcp's tools load on first use
    tools: async ({ requestContext }) => ({
      [ASK_USER_TOOL]: askUserTool,
      [CALCULATE_TOOL]: calculateTool,
      ...selectToolsForConversationType(await toolLoader.loadTools(), readConversationType(requestContext)),
    }),
  });

  return { agent, memory, toolLoader, limits: config.agentLimits, logger: agentLogger };
};
