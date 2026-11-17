import type { UnbackedClaim } from "@spiich/shared";
import { index, jsonb, pgTable, timestamp, unique, uuid, text } from "drizzle-orm/pg-core";
import { verificationStatus } from "./verificationStatus.ts";

/** The warning an AI answer (a Mastra message) was shown with, so a reopened chat shows it again. */
export const answerVerificationsTable = pgTable(
  "answer_verifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull(),
    conversationId: uuid("conversation_id").notNull(),
    messageId: text("message_id").notNull(),
    status: verificationStatus("status").notNull(),
    claims: jsonb("claims").$type<UnbackedClaim[]>().notNull().default([]),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    unique("answer_verifications_message_unique").on(table.messageId),
    index("answer_verifications_conversation_index").on(table.userId, table.conversationId),
  ]
);
