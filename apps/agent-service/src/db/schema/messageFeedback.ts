import { index, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { feedbackRating } from "./feedbackRating.ts";

/** A user's 👍 or 👎 on one AI reply (a Mastra message), with what was wrong; rating again replaces it. */
export const messageFeedbackTable = pgTable(
  "message_feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    conversationId: uuid("conversation_id").notNull(),
    messageId: text("message_id").notNull(),
    rating: feedbackRating("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("message_feedback_user_message_unique").on(table.userId, table.messageId),
    index("message_feedback_conversation_index").on(table.userId, table.conversationId),
  ]
);
