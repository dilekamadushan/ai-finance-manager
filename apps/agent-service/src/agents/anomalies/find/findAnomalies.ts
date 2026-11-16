import { readToolFailure } from "../../../mappers/readToolFailure.ts";
import { FinderSkippedToolsError } from "../../../errors/FinderSkippedToolsError.ts";
import type { ChunkLike } from "../../shared/types.ts";
import { buildFinderTask } from "../prompts/buildFinderTask.ts";
import { proposedFindingsSchema } from "../schemas/proposedFindingsSchema.ts";
import { FINDINGS_STRUCTURING_INSTRUCTIONS } from "../constants.ts";
import { prepareFinderToolChoice } from "./prepareFinderToolChoice.ts";
import type { FindAnomaliesRun, FoundAnomalies } from "../types.ts";

/** Runs the finder over the period; keeps every tool result it read, which is the evidence its findings must match. */
export const findAnomalies = async ({
  finderAgent,
  findingsModel,
  taskInput,
  requestContext,
  limits,
  abortSignal,
  logger,
}: FindAnomaliesRun): Promise<FoundAnomalies> => {
  const finderTask = buildFinderTask(taskInput);
  const finderStream = await finderAgent.stream(finderTask, {
    requestContext,
    abortSignal,
    maxSteps: limits.maxSteps,
    prepareStep: prepareFinderToolChoice(limits.maxSteps),
    // Two steps: the tool-using finder answers in its own words, then a small call fits that to the schema.
    structuredOutput: {
      schema: proposedFindingsSchema,
      model: findingsModel,
      instructions: FINDINGS_STRUCTURING_INSTRUCTIONS,
    },
    modelSettings: { maxOutputTokens: limits.maxOutputTokens, maxRetries: limits.modelMaxRetries },
  });
  const toolResults: unknown[] = [];
  const toolsUsed: string[] = [];

  for await (const chunk of finderStream.fullStream as AsyncIterable<ChunkLike>) {
    // Mastra reports a failed model call as a chunk.
    if (chunk.type === "error") throw chunk.payload?.error;

    const toolFailure = readToolFailure(chunk);

    if (toolFailure) logger.warn(toolFailure, "tool call failed");

    if (chunk.type === "tool-call") toolsUsed.push(String(chunk.payload?.toolName ?? ""));

    if (chunk.type === "tool-result" && !toolFailure) toolResults.push(chunk.payload?.result);
  }

  // Belt and braces: the first step is forced to call a tool, so an empty list here means something went wrong.
  if (toolsUsed.length === 0) throw new FinderSkippedToolsError();

  const proposed = await finderStream.object;

  // An answer that doesn't match the schema is a failure, never an empty "nothing found".
  if (!proposed) throw new Error("The anomalies finder's answer didn't match its schema");

  const finishReason = await finderStream.finishReason;

  return { proposedFindings: proposed.findings, toolResults, toolsUsed, finishReason };
};
