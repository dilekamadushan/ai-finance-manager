import type { MastraModelConfig } from "@mastra/core/llm";
import { MODEL_PROVIDER } from "./constants.ts";
import type { LlmSettings } from "./types.ts";

export const createChatModel = ({ apiKey, model }: LlmSettings): MastraModelConfig => ({
  id: `${MODEL_PROVIDER}/${model}` as const,
  apiKey,
});
