import type { Memory } from "@mastra/memory";
import type { AnomalyStatusFilter, ConversationType } from "@spiich/shared";
import type { DbClient } from "../db/types.ts";
import type { ConfirmedAnomaly, StoredThread } from "../mappers/types.ts";
import type { CheckRunCounts, NewCheckRunRow } from "../repositories/types.ts";

export type ListAnomaliesOptions = { dbClient: DbClient; userId: string; statusFilter: AnomalyStatusFilter };

export type DismissAnomalyOptions = { dbClient: DbClient; userId: string; anomalyId: string; note: string | null };

export type ResolveAnomaliesOptions = { dbClient: DbClient; userId: string; anomalyIds: string[] };

export type CheckRunTrigger = NonNullable<NewCheckRunRow["trigger"]>;

/** The entry dates a check covers, both days included. */
export type CheckPeriod = { from: string; to: string };

export type StartCheckRunOptions = {
  dbClient: DbClient;
  userId: string;
  trigger: CheckRunTrigger;
  period: CheckPeriod;
  runDate: string;
  staleBefore: Date;
};

export type RecordCheckRunOptions = {
  dbClient: DbClient;
  userId: string;
  runId: string;
  counts: CheckRunCounts;
  confirmedAnomalies: ConfirmedAnomaly[];
};

export type FailCheckRunOptions = { dbClient: DbClient; runId: string; failure: string };

export type CheckStatusOptions = { dbClient: DbClient; userId: string; staleBefore: Date };

export type FinishedRunOptions = { dbClient: DbClient; userId: string; runDate: string };

export type ConversationRef = { memory: Memory; userId: string; conversationId: string };

export type CreateConversationOptions = { memory: Memory; userId: string; conversationType: ConversationType };

export type TitleUpdate = { memory: Memory; thread: StoredThread; text: string };

export type ListConversationsOptions = { memory: Memory; userId: string; conversationType?: ConversationType };
