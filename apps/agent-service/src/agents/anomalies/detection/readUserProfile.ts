import type { Memory } from "@mastra/memory";

/** The chat agent's profile of this user, read only. */
export const readUserProfile = async (memory: Memory, userId: string) => {
  const memoryStore = await memory.storage.getStore("memory");
  const userResource = await memoryStore?.getResourceById({ resourceId: userId });

  return userResource?.workingMemory ?? null;
};
