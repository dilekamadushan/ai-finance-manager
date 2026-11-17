import { createNotFoundError } from "@spiich/errors";
import { CONVERSATION_LIST_LIMIT, CONVERSATION_NOT_FOUND, TITLE_MAX_LENGTH } from "./constants.ts";
import { mapChatMessages } from "../mappers/mapChatMessages.ts";
import { mapConversation } from "../mappers/mapConversation.ts";
import { selectConversationFeedback } from "../repositories/messageFeedbackRepository.ts";
import { selectConversationVerifications } from "../repositories/answerVerificationsRepository.ts";
import { mapAnswerVerification } from "../mappers/mapAnswerVerification.ts";
import type {
  ConversationMessagesOptions,
  ConversationRef,
  CreateConversationOptions,
  ListConversationsOptions,
  TitleUpdate,
} from "./types.ts";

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

/** The conversation as the chat shows it: each reply with the user's 👍 or 👎 and the warning it was shown with. */
export const listConversationMessages = async ({
  memory,
  dbClient,
  userId,
  conversationId,
}: ConversationMessagesOptions) => {
  await findConversation({ memory, userId, conversationId });

  const { messages } = await memory.recall({ threadId: conversationId, resourceId: userId, perPage: false });
  const [feedbackRows, verificationRows] = await Promise.all([
    selectConversationFeedback(dbClient, { userId, conversationId }),
    selectConversationVerifications(dbClient, { userId, conversationId }),
  ]);
  const ratingByMessageId = new Map(feedbackRows.map((feedbackRow) => [feedbackRow.messageId, feedbackRow.rating]));
  const verificationByMessageId = new Map(
    verificationRows.map((verificationRow) => [verificationRow.messageId, mapAnswerVerification(verificationRow)])
  );

  return mapChatMessages(messages).map((chatMessage) => ({
    ...chatMessage,
    feedback: chatMessage.id ? (ratingByMessageId.get(chatMessage.id) ?? null) : null,
    verification: chatMessage.id ? (verificationByMessageId.get(chatMessage.id) ?? null) : null,
  }));
};

export const setTitleFromFirstMessage = async ({ memory, thread, text }: TitleUpdate) => {
  if (thread.title) return;

  await memory.updateThread({ id: thread.id, title: text.slice(0, TITLE_MAX_LENGTH), metadata: thread.metadata ?? {} });
};
