import { createNotFoundError } from "@spiich/errors";
import { CONVERSATION_NOT_FOUND, TITLE_MAX_LENGTH } from "./constants.ts";
import { mapConversation } from "../mappers/mapConversation.ts";
import type { ConversationRef, CreateConversationOptions, TitleUpdate } from "./types.ts";

export const createConversation = async ({ memory, userId, kind }: CreateConversationOptions) =>
  mapConversation(await memory.createThread({ resourceId: userId, metadata: { kind } }));

/** Another user's conversation answers 404, the same as one that doesn't exist. */
export const findConversation = async ({ memory, userId, conversationId }: ConversationRef) => {
  const thread = await memory.getThreadById({ threadId: conversationId });

  if (!thread || thread.resourceId !== userId) throw createNotFoundError(CONVERSATION_NOT_FOUND);

  return thread;
};

export const setTitleFromFirstMessage = async ({ memory, thread, text }: TitleUpdate) => {
  if (thread.title) return;

  await memory.updateThread({ id: thread.id, title: text.slice(0, TITLE_MAX_LENGTH), metadata: thread.metadata ?? {} });
};
