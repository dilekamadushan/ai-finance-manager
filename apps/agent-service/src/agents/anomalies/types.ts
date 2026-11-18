import type { ClaimsVerifier } from "../shared/verify/types.ts";
import type { Agent } from "@mastra/core/agent";
import type { MastraModelConfig } from "@mastra/core/llm";
import type { RequestContext } from "@mastra/core/request-context";
import type { AccountingApiClient } from "@spiich/accounting-client";
import type { Memory } from "@mastra/memory";
import type { Logger } from "@spiich/logger";
import type { Account, AccountLedger, Anomaly, AnomalyDetectionStatus, JournalEntry } from "@spiich/shared";
import type { z } from "zod";
import type { AgentLimits, Config } from "../../config/types.ts";
import type { AnomalyDetectionPeriod, AnomalyDetectionTrigger } from "../../services/types.ts";
import type { ConfirmedAnomaly } from "../../mappers/types.ts";
import type { DbClient } from "../../db/types.ts";
import type { McpToolLoader } from "../shared/types.ts";
import type { StructuredCall } from "../shared/llm/types.ts";
import type { judgementSchema } from "./schemas/judgementSchema.ts";
import type { proposedFindingsSchema } from "./schemas/proposedFindingsSchema.ts";

export type ProposedFinding = z.output<typeof proposedFindingsSchema>["findings"][number];

export type Judgement = z.output<typeof judgementSchema>;

/** A proposed finding whose entries were seen in the tool results, so their numbers resolve to real ids. */
export type VerifiedFinding = ProposedFinding & { entryId: string; relatedEntryId?: string };

/** `findingsModel` turns the finder's written answer into the findings schema (a separate, simple call). */
export type AnomaliesAgents = {
  finderAgent: Agent;
  findingsModel: MastraModelConfig;
  judgeFinding: StructuredCall<Judgement>;
  verifyClaims: ClaimsVerifier;
};

/** `finderModel`, `judgeModel` and `verifierModel` replace Claude in tests. */
export type AnomaliesAgentsOptions = {
  config: Config;
  toolLoader: McpToolLoader;
  finderModel?: MastraModelConfig;
  judgeModel?: MastraModelConfig;
  verifierModel?: MastraModelConfig;
};

/** What a check needs to act as one user: their token for every call, and a correlation id for its logs. */
/** Who a check is for; its calls act for that user with the accounting API key, under this correlation id. */
export type AnomalyDetectionIdentity = { userId: string; correlationId: string };

/** The whole period, loaded by code: every posted entry in it and the chart of accounts. */
export type PeriodRecords = { accounts: Account[]; entries: JournalEntry[] };

/** `userProfile`: what the user has told the chat agent about how they record things; their words, not facts. */
export type FinderTaskInput = {
  period: AnomalyDetectionPeriod;
  today: string;
  dismissedAnomalies: Anomaly[];
  periodRecords: PeriodRecords;
  userProfile: string | null;
};

export type JudgeTaskInput = {
  finding: VerifiedFinding;
  evidence: JudgeEvidence;
  dismissedAnomalies: Anomaly[];
  userProfile: string | null;
};

export type FindAnomaliesRun = {
  finderAgent: Agent;
  findingsModel: MastraModelConfig;
  taskInput: FinderTaskInput;
  requestContext: RequestContext;
  limits: AgentLimits;
  abortSignal: AbortSignal;
  logger: Logger;
};

/** The finder's proposals and every tool result it read, which are the evidence for verifying them. */
export type FoundAnomalies = {
  proposedFindings: ProposedFinding[];
  toolResults: unknown[];
  toolsUsed: string[];
  finishReason: string | undefined;
};

export type JudgeAnomaliesRun = {
  judgeFinding: StructuredCall<Judgement>;
  verifyClaims: ClaimsVerifier;
  findings: VerifiedFinding[];
  dismissedAnomalies: Anomaly[];
  userProfile: string | null;
  apiClient: AccountingApiClient;
  limits: AgentLimits;
  abortSignal: AbortSignal;
  logger: Logger;
};

/** What the judge reads about one finding: the entries involved and the flagged account's history. */
export type JudgeEvidence = {
  flaggedEntry: JournalEntry;
  relatedEntry: JournalEntry | null;
  accountHistory: AccountLedger | null;
};

/** A run row that was started: its id and the entry dates it checks. */
export type StartedRun = { id: string; period: AnomalyDetectionPeriod; today: string };

export type AnomalyDetectionRun = {
  agents: AnomaliesAgents;
  dbClient: DbClient;
  memory: Memory;
  run: StartedRun;
  identity: AnomalyDetectionIdentity;
  config: Config;
  logger: Logger;
};

export type AnomalyDetectionSummary = {
  proposedCount: number;
  verifiedCount: number;
  confirmedAnomalies: ConfirmedAnomaly[];
  newAlertCount: number;
};

export type AnomalyDetectionRunnerOptions = {
  agents: AnomaliesAgents;
  dbClient: DbClient;
  memory: Memory;
  config: Config;
  logger: Logger;
};

/** "started" when a check began; "running" when one was already going for this user. */
export type DetectionStart = { status: "started" | "running"; finished: Promise<void> };

export type AnomalyDetectionRunner = {
  startDetection: (identity: AnomalyDetectionIdentity, trigger: AnomalyDetectionTrigger) => Promise<DetectionStart>;
  readStatus: (userId: string) => Promise<AnomalyDetectionStatus>;
};

/** One judgement to make: the finding plus everything the judge call needs. */
export type JudgeFindingRun = Omit<JudgeAnomaliesRun, "findings"> & { finding: VerifiedFinding };

/** Why a proposed finding was dropped before judging. */
export type DroppedFinding = {
  entryNumber: string;
  problem: "entry not seen in the tool results" | "duplicate without its other copy";
};

export type VerifiedAnomalies = { verifiedFindings: VerifiedFinding[]; droppedFindings: DroppedFinding[] };

/** An entry number and its id, as one tool result showed them. */
export type SeenEntry = { number: string; id: string };

export type ResolveReversedRun = { dbClient: DbClient; apiClient: AccountingApiClient; userId: string; logger: Logger };

/** `finderModel`, `judgeModel` and `verifierModel` replace Claude in tests. */
export type AnomaliesRuntimeOptions = {
  config: Config;
  logger: Logger;
  dbClient: DbClient;
  toolLoader: McpToolLoader;
  memory: Memory;
  finderModel?: MastraModelConfig;
  judgeModel?: MastraModelConfig;
  verifierModel?: MastraModelConfig;
};

/** What the rest of the service uses: the check runner, and the logger every anomalies line goes to. */
export type AnomaliesRuntime = {
  detectionRunner: AnomalyDetectionRunner;
  detectionAfterPosting: AnomalyDetectionAfterPosting;
  logger: Logger;
};

export type AnomalyDetectionAfterPostingOptions = { runner: AnomalyDetectionRunner; delayMs: number; logger: Logger };

/** The users waiting for a check after posting, by id, each with the timer that will start it. */
export type AnomalyDetectionAfterPostingState = AnomalyDetectionAfterPostingOptions & {
  waitingChecks: Map<string, NodeJS.Timeout>;
};

export type AnomalyDetectionAfterPosting = {
  scheduleDetection: (identity: AnomalyDetectionIdentity) => void;
  stop: () => void;
};
