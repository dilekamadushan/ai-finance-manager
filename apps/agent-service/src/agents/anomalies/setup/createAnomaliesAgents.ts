import { Agent } from "@mastra/core/agent";
import { createChatModel } from "../../../llm/createChatModel.ts";
import { selectTools } from "../../shared/tools/selectTools.ts";
import { calculateTool } from "../../shared/tools/calculateTool.ts";
import { CALCULATE_TOOL } from "../../shared/tools/constants.ts";
import { ANOMALIES_FINDER_ID, ANOMALIES_JUDGE_ID, ANOMALY_TOOL_NAMES } from "../constants.ts";
import { buildFinderInstructions } from "../prompts/buildFinderInstructions.ts";
import { buildJudgeInstructions } from "../prompts/buildJudgeInstructions.ts";
import { judgementSchema } from "../schemas/judgementSchema.ts";
import { createStructuredCall } from "../../shared/llm/createStructuredCall.ts";
import { createClaimsVerifier } from "../../shared/verify/createClaimsVerifier.ts";
import type { AnomaliesAgents, AnomaliesAgentsOptions } from "../types.ts";

export const createAnomaliesAgents = ({
  config,
  toolLoader,
  finderModel,
  judgeModel,
  verifierModel,
}: AnomaliesAgentsOptions): AnomaliesAgents => {
  const model = createChatModel(config.llm);

  const finderAgent = new Agent({
    id: ANOMALIES_FINDER_ID,
    name: "Tally anomalies finder",
    instructions: buildFinderInstructions(),
    model: finderModel ?? model,
    tools: async () => {
      const mcpTools = await toolLoader.loadTools();

      return { ...selectTools(mcpTools, ANOMALY_TOOL_NAMES), [CALCULATE_TOOL]: calculateTool };
    },
  });

  const judgeFinding = createStructuredCall({
    name: ANOMALIES_JUDGE_ID,
    instructions: buildJudgeInstructions(),
    schema: judgementSchema,
    model: judgeModel ?? model,
  });

  const verifyClaims = createClaimsVerifier(verifierModel ?? model);

  // The finder writes its findings freely; this model then turns that answer into the findings schema.
  return { finderAgent, findingsModel: finderModel ?? model, judgeFinding, verifyClaims };
};
