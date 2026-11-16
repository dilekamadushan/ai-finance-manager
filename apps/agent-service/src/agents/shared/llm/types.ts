import type { MastraModelConfig } from "@mastra/core/llm";
import type { z } from "zod";
import type { AgentLimits } from "../../../config/types.ts";

/** `name` names the call in errors and traces; `instructions` are its standing rules. */
export type StructuredCallOptions<Schema extends z.ZodType> = {
  name: string;
  instructions: string;
  schema: Schema;
  model: MastraModelConfig;
};

export type StructuredCallRun = { limits: AgentLimits; abortSignal: AbortSignal };

export type StructuredCall<Output> = (prompt: string, run: StructuredCallRun) => Promise<Output>;
