import { Agent } from "@mastra/core/agent";
import type { z } from "zod";
import type { StructuredCallOptions, StructuredCallRun } from "./types.ts";

/** One model call that answers with data (no tools, memory or loop); a reply off the schema throws. */
export const createStructuredCall = <Schema extends z.ZodType>({
  name,
  instructions,
  schema,
  model,
}: StructuredCallOptions<Schema>) => {
  // A Mastra agent with no tools is just its model setup: retries, provider options and the test model all apply.
  const caller = new Agent({ id: name, name, instructions, model });

  return async (prompt: string, { limits, abortSignal }: StructuredCallRun): Promise<z.output<Schema>> => {
    const output = await caller.generate(prompt, {
      abortSignal,
      structuredOutput: { schema },
      modelSettings: { maxOutputTokens: limits.maxOutputTokens, maxRetries: limits.modelMaxRetries },
    });

    if (!output.object) throw new Error(`${name}: the answer didn't match its schema`);

    return output.object as z.output<Schema>;
  };
};
