import type { AnomalyStatusFilter } from "@spiich/shared";
import type { anomaliesTable } from "../db/schema/anomalies.ts";
import type { anomalyDetectionRunsTable } from "../db/schema/anomalyDetectionRuns.ts";
import type { messageFeedbackTable } from "../db/schema/messageFeedback.ts";
import type { answerVerificationsTable } from "../db/schema/answerVerifications.ts";

export type AnomalyRow = typeof anomaliesTable.$inferSelect;

export type NewAnomalyRow = typeof anomaliesTable.$inferInsert;

export type NewAnomalyDetectionRunRow = typeof anomalyDetectionRunsTable.$inferInsert;

export type AnomaliesQuery = { userId: string; statusFilter: AnomalyStatusFilter };

export type AnomalyRef = { userId: string; anomalyId: string };

export type AnomalyDismissal = AnomalyRef & { note: string | null };

/** How many findings each step kept: proposed by the finder, verified by code, confirmed by the judge. */
export type AnomalyDetectionCounts = { proposedCount: number; verifiedCount: number; confirmedCount: number };

/** Runs still "running" that started before `startedBefore` are closed as failed, with `failure` as the reason. */
export type StaleRunsRef = { userId: string; startedBefore: Date; failure: string };

export type RunFinish = { runId: string; counts: AnomalyDetectionCounts & { newAlertCount: number } };

export type RunFailure = { runId: string; failure: string };

export type RunDayRef = { userId: string; runDate: string };

export type MessageFeedbackRow = typeof messageFeedbackTable.$inferSelect;

export type NewMessageFeedbackRow = typeof messageFeedbackTable.$inferInsert;

export type ConversationFeedbackQuery = { userId: string; conversationId: string };

export type AnswerVerificationRow = typeof answerVerificationsTable.$inferSelect;

export type NewAnswerVerificationRow = typeof answerVerificationsTable.$inferInsert;
