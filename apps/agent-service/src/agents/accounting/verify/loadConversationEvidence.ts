import { MEMORY_LAST_MESSAGES } from "../constants.ts";
import type { ConversationEvidenceRequest } from "../types.ts";
import { readConversationEvidence } from "./readConversationEvidence.ts";

export const loadConversationEvidence = async ({
  memory,
  conversationId,
  userId,
  logger,
}: ConversationEvidenceRequest) => {
  try {
    const { messages } = await memory.recall({
      threadId: conversationId,
      resourceId: userId,
      perPage: MEMORY_LAST_MESSAGES,
      orderBy: { field: "createdAt", direction: "DESC" },
    });

    return readConversationEvidence(messages);
  } catch (error) {
    logger.warn({ err: error, conversationId }, "could not read the conversation for the figures check");

    return [];
  }
};
