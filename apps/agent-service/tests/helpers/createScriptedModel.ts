import { MastraLanguageModelV2Mock } from "@mastra/core/test-utils/llm-mock";
import type { ScriptedStep } from "./types.ts";

const USAGE = { inputTokens: 10, outputTokens: 5, totalTokens: 15 };

const buildParts = (step: ScriptedStep) => {
  if ("tool" in step) {
    return [
      { type: "stream-start", warnings: [] },
      {
        type: "tool-call",
        toolCallId: `call-${crypto.randomUUID()}`,
        toolName: step.tool,
        input: JSON.stringify(step.input),
      },
      { type: "finish", finishReason: "tool-calls", usage: USAGE },
    ];
  }

  if ("text" in step) {
    return [
      { type: "stream-start", warnings: [] },
      { type: "text-start", id: "t" },
      { type: "text-delta", id: "t", delta: step.text },
      { type: "text-end", id: "t" },
      { type: "finish", finishReason: step.finishReason ?? "stop", usage: USAGE },
    ];
  }

  throw Object.assign(new Error(step.error.message), { name: "AI_APICallError", statusCode: step.error.statusCode });
};

/** A model that plays the given steps in order, one per model call; the last step repeats if it is called again. */
export const createScriptedModel = (steps: ScriptedStep[]) => {
  let call = 0;

  return new MastraLanguageModelV2Mock({
    // A single call (generate) answers with the step's text; tool steps are for the streamed loop.
    doGenerate: async () => {
      const step = steps[Math.min(call, steps.length - 1)]!;

      call += 1;

      if (!("text" in step)) throw new Error("A scripted generate step must be text");

      return {
        content: [{ type: "text" as const, text: step.text }],
        finishReason: "stop" as const,
        usage: USAGE,
        warnings: [],
      };
    },
    doStream: async () => {
      const step = steps[Math.min(call, steps.length - 1)]!;
      const parts = buildParts(step);

      call += 1;

      return {
        stream: new ReadableStream<never>({
          start: (controller) => {
            parts.forEach((part) => controller.enqueue(part as never));
            controller.close();
          },
        }),
      };
    },
  });
};
