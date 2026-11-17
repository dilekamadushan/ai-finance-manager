import { createNotFoundError } from "@spiich/errors";
import { mapMessageFeedback } from "../mappers/mapMessageFeedback.ts";
import { insertMessageFeedback } from "../repositories/messageFeedbackRepository.ts";
import { MESSAGE_NOT_FOUND } from "./constants.ts";
import { findConversation } from "./conversationsService.ts";
import type { SaveMessageFeedbackOptions } from "./types.ts";

/** Saves the user's rating of one of the AI's replies in their own conversation; anything else answers 404. */
export const saveMessageFeedback = async ({
  memory,
  dbClient,
  userId,
  conversationId,
  messageId,
  feedback,
}: SaveMessageFeedbackOptions) => {
  await findConversation({ memory, userId, conversationId });

  const { messages } = await memory.recall({ threadId: conversationId, resourceId: userId, perPage: false });
  const isAgentReply = messages.some((message) => message.id === messageId && message.role === "assistant");

  if (!isAgentReply) throw createNotFoundError(MESSAGE_NOT_FOUND);

  const feedbackRow = await insertMessageFeedback(dbClient, {
    userId,
    conversationId,
    messageId,
    rating: feedback.rating,
    comment: feedback.comment,
  });

  return mapMessageFeedback(feedbackRow);
};
