import { Memory } from "@mastra/memory";
import { MEMORY_LAST_MESSAGES, WORKING_MEMORY_TEMPLATE } from "../constants.ts";
import type { MemoryStorage } from "../types.ts";

/**
 * Working memory keeps a short profile per user across conversations
 */
export const createAgentMemory = (storage: MemoryStorage) =>
  new Memory({
    storage,
    options: {
      lastMessages: MEMORY_LAST_MESSAGES,
      semanticRecall: false,
      workingMemory: { enabled: true, scope: "resource", template: WORKING_MEMORY_TEMPLATE },
    },
  });
