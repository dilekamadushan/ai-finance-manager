import type { Agent } from "@mastra/core/agent";
import type { RequestContext } from "@mastra/core/request-context";
import type { Memory } from "@mastra/memory";
import type { MastraCompositeStore } from "@mastra/core/storage";
import type { AgentReplyEnd, AgentStreamEvent, AnswerVerification, ConversationType } from "@spiich/shared";
import type { Logger } from "@spiich/logger";
import type { MastraModelConfig } from "@mastra/core/llm";
import type { AgentLimits, Config } from "../../config/types.ts";
import type { StructuredCall, StructuredCallRun } from "../shared/llm/types.ts";
import type { ClaimsVerifier } from "../shared/verify/types.ts";
import type { z } from "zod";
import type { counterpartySchema } from "./schemas/counterpartySchema.ts";
import type { McpToolLoader } from "../shared/types.ts";
import type { DbClient } from "../../db/types.ts";

export type InstructionsContext = { today: string; conversationType: ConversationType };

export type ToolCallPart = { type: "tool-call"; toolName: string };

export type StopConditionInput = { steps: { content?: readonly unknown[] }[] };

export type AccountingAgentRuntime = {
  agent: Agent;
  findCounterparty: StructuredCall<z.output<typeof counterpartySchema>>;
  verifyClaims: ClaimsVerifier;
  memory: Memory;
  limits: AgentLimits;
  logger: Logger;
};

export type AgentReplyRequest = {
  conversationId: string;
  userId: string;
  text: string;
  requestContext: RequestContext;
  abortSignal: AbortSignal;
};

export type AgentReplyRun = {
  accountingAgentRuntime: AccountingAgentRuntime;
  reply: AgentReplyRequest;
  emit: (event: AgentStreamEvent) => void;
};

/** What the reply did, plus the text it said and what it can be checked against. */
export type ReplySummary = {
  toolsUsed: string[];
  asked: boolean;
  drafted: boolean;
  suggested: boolean;
  answer: string;
  evidence: string[];
};

export type ReplyNotice = { reason: "step-limit" | "output-limit" | "no-answer"; text: string };

export type ReplyOutcome = { end: AgentReplyEnd; notice: ReplyNotice | null };

/** How a reply ended, the id Mastra saved it under, and the warning it was shown with (to save with it). */
export type AgentReplyResult = { end: AgentReplyEnd; messageId: string; verification: AnswerVerification | null };

/** The token counts worth logging; the provider's raw usage is left out. */
export type ReplyUsage = { inputTokens?: number; outputTokens?: number; cachedInputTokens?: number };

export type MemoryStorage = MastraCompositeStore;

/** `memory` is the shared agent memory (the profile lives there); `model` and `verifierModel` replace Claude in tests. */
export type RuntimeOptions = {
  config: Config;
  logger: Logger;
  dbClient: DbClient;
  toolLoader: McpToolLoader;
  memory: Memory;
  model?: MastraModelConfig;
  verifierModel?: MastraModelConfig;
};

export type AnswerCheck = {
  answer: string;
  evidence: string[];
  conversationId: string;
  verifyClaims: ClaimsVerifier;
  run: StructuredCallRun;
  logger: Logger;
  emit: (event: AgentStreamEvent) => void;
};

export type SuggestionCheck = {
  event: AgentStreamEvent;
  evidence: string[];
  conversationId: string;
  logger: Logger;
};

export type ConversationEvidenceRequest = { memory: Memory; conversationId: string; userId: string; logger: Logger };
