import { and, eq, sql } from "drizzle-orm";
import { messageFeedbackTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { ConversationFeedbackQuery, MessageFeedbackRow, NewMessageFeedbackRow } from "./types.ts";

/** One rating per user and reply: rating again replaces the rating and the comment. */
export const insertMessageFeedback = async (
  databaseExecutor: DatabaseExecutor,
  feedbackRow: NewMessageFeedbackRow
): Promise<MessageFeedbackRow> => {
  const [savedRow] = await databaseExecutor
    .insert(messageFeedbackTable)
    .values(feedbackRow)
    .onConflictDoUpdate({
      target: [messageFeedbackTable.userId, messageFeedbackTable.messageId],
      set: { rating: feedbackRow.rating, comment: feedbackRow.comment ?? null, updatedAt: sql`now()` },
    })
    .returning();

  return savedRow!;
};

export const selectConversationFeedback = (
  databaseExecutor: DatabaseExecutor,
  { userId, conversationId }: ConversationFeedbackQuery
): Promise<MessageFeedbackRow[]> =>
  databaseExecutor
    .select()
    .from(messageFeedbackTable)
    .where(and(eq(messageFeedbackTable.userId, userId), eq(messageFeedbackTable.conversationId, conversationId)));
