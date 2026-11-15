import { createNotFoundError } from "@spiich/errors";
import { CONVERSATION_LIST_LIMIT, CONVERSATION_NOT_FOUND, TITLE_MAX_LENGTH } from "./constants.ts";
import { mapChatMessages } from "../mappers/mapChatMessages.ts";
import { mapConversation } from "../mappers/mapConversation.ts";
import type { ConversationRef, CreateConversationOptions, ListConversationsOptions, TitleUpdate } from "./types.ts";

export const createConversation = async ({ memory, userId, conversationType }: CreateConversationOptions) =>
  mapConversation(await memory.createThread({ resourceId: userId, metadata: { type: conversationType } }));

/** The caller's conversations, most recently active first; `conversationType` narrows them to "entry" or "chat". */
export const listConversations = async ({ memory, userId, conversationType }: ListConversationsOptions) => {
  const filter: { resourceId: string; metadata?: { type: string } } = { resourceId: userId };

  if (conversationType) filter.metadata = { type: conversationType };

  const { threads } = await memory.listThreads({
    filter,
    orderBy: { field: "updatedAt", direction: "DESC" },
    perPage: CONVERSATION_LIST_LIMIT,
  });

  return threads.map(mapConversation);
};

/** Another user's conversation answers 404, the same as one that doesn't exist. */
export const findConversation = async ({ memory, userId, conversationId }: ConversationRef) => {
  const conversationThread = await memory.getThreadById({ threadId: conversationId });

  if (!conversationThread || conversationThread.resourceId !== userId) {
    throw createNotFoundError(CONVERSATION_NOT_FOUND);
  }

  return { conversationThread, conversation: mapConversation(conversationThread) };
};

export const listConversationMessages = async ({ memory, userId, conversationId }: ConversationRef) => {
  await findConversation({ memory, userId, conversationId });

  const { messages } = await memory.recall({ threadId: conversationId, resourceId: userId, perPage: false });

  return mapChatMessages(messages);
};

export const setTitleFromFirstMessage = async ({ memory, thread, text }: TitleUpdate) => {
  if (thread.title) return;

  await memory.updateThread({ id: thread.id, title: text.slice(0, TITLE_MAX_LENGTH), metadata: thread.metadata ?? {} });
};
