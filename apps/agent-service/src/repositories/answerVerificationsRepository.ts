import { and, eq } from "drizzle-orm";
import { answerVerificationsTable } from "../db/schema/index.ts";
import type { DatabaseExecutor } from "../db/types.ts";
import type { AnswerVerificationRow, ConversationFeedbackQuery, NewAnswerVerificationRow } from "./types.ts";

export const insertAnswerVerification = async (
  databaseExecutor: DatabaseExecutor,
  verificationRow: NewAnswerVerificationRow
) => {
  await databaseExecutor.insert(answerVerificationsTable).values(verificationRow);
};

export const selectConversationVerifications = (
  databaseExecutor: DatabaseExecutor,
  { userId, conversationId }: ConversationFeedbackQuery
): Promise<AnswerVerificationRow[]> =>
  databaseExecutor
    .select()
    .from(answerVerificationsTable)
    .where(
      and(eq(answerVerificationsTable.userId, userId), eq(answerVerificationsTable.conversationId, conversationId))
    );
