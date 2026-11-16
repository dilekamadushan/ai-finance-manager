import { Memory } from "@mastra/memory";
import { MEMORY_LAST_MESSAGES } from "../constants.ts";
import type { MemoryStorage } from "../types.ts";
import { workingMemorySchema } from "./workingMemorySchema.ts";

/**
 * Working memory keeps a short profile per user across conversations
 */
export const createAgentMemory = (storage: MemoryStorage) =>
  new Memory({
    storage,
    options: {
      lastMessages: MEMORY_LAST_MESSAGES,
      semanticRecall: false,
      workingMemory: { enabled: true, scope: "resource", schema: workingMemorySchema },
    },
  });
