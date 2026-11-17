import type { Memory } from "@mastra/memory";
import type {
  AccountCorrectionRequest,
  AnomalyStatusFilter,
  ConversationType,
  AnswerVerification,
  MessageFeedbackRequest,
} from "@spiich/shared";
import type { Logger } from "@spiich/logger";
import type { AccountingAgentRuntime } from "../agents/accounting/types.ts";
import type { DbClient } from "../db/types.ts";
import type { ConfirmedAnomaly, StoredThread } from "../mappers/types.ts";
import type { AnomalyDetectionCounts, NewAnomalyDetectionRunRow } from "../repositories/types.ts";

export type ListAnomaliesOptions = { dbClient: DbClient; userId: string; statusFilter: AnomalyStatusFilter };

export type DismissAnomalyOptions = { dbClient: DbClient; userId: string; anomalyId: string; note: string | null };

export type ResolveAnomaliesOptions = { dbClient: DbClient; userId: string; anomalyIds: string[] };

export type AnomalyDetectionTrigger = NonNullable<NewAnomalyDetectionRunRow["trigger"]>;

/** The entry dates a check covers, both days included. */
export type AnomalyDetectionPeriod = { from: string; to: string };

export type StartAnomalyDetectionRunOptions = {
  dbClient: DbClient;
  userId: string;
  trigger: AnomalyDetectionTrigger;
  period: AnomalyDetectionPeriod;
  runDate: string;
  staleBefore: Date;
};

export type FinishAnomalyDetectionRunOptions = {
  dbClient: DbClient;
  userId: string;
  runId: string;
  counts: AnomalyDetectionCounts;
  confirmedAnomalies: ConfirmedAnomaly[];
};

export type FailAnomalyDetectionRunOptions = { dbClient: DbClient; userId: string; runId: string; failure: string };

export type AnomalyDetectionStatusOptions = { dbClient: DbClient; userId: string; staleBefore: Date };

export type FinishedAnomalyDetectionOptions = { dbClient: DbClient; userId: string; runDate: string };

export type ConversationRef = { memory: Memory; userId: string; conversationId: string };

export type CreateConversationOptions = { memory: Memory; userId: string; conversationType: ConversationType };

export type TitleUpdate = { memory: Memory; thread: StoredThread; text: string };

export type ListConversationsOptions = { memory: Memory; userId: string; conversationType?: ConversationType };

export type AccountCorrectionOptions = {
  accountingAgentRuntime: AccountingAgentRuntime;
  userId: string;
  conversationId: string;
  correction: AccountCorrectionRequest;
};

/** The conversation's messages with the user's ratings of the AI's replies, read from agent-service's own table. */
export type ConversationMessagesOptions = ConversationRef & { dbClient: DbClient };

export type SaveMessageFeedbackOptions = ConversationMessagesOptions & {
  messageId: string;
  feedback: Required<MessageFeedbackRequest>;
};

export type SaveAnswerVerificationOptions = {
  dbClient: DbClient;
  logger: Logger;
  userId: string;
  conversationId: string;
  messageId: string;
  verification: AnswerVerification;
};
