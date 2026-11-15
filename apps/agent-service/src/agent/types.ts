import type { Agent } from "@mastra/core/agent";
import type { RequestContext } from "@mastra/core/request-context";
import type { Memory } from "@mastra/memory";
import type { MastraCompositeStore } from "@mastra/core/storage";
import type { AgentReplyEnd, AgentStreamEvent, ConversationType } from "@spiich/shared";
import type { Logger } from "@spiich/logger";
import type { MastraModelConfig } from "@mastra/core/llm";
import type { AgentLimits, Config } from "../config/types.ts";
import type { createMcpToolLoader } from "./tools/createMcpToolLoader.ts";

export type InstructionsContext = { today: string; conversationType: ConversationType };

export type McpToolLoader = ReturnType<typeof createMcpToolLoader>;

/** What a stream chunk looks like to us: its type and payload; everything else is ignored. */
export type ChunkLike = { type: string; payload?: Record<string, unknown> };

export type ToolCallPart = { type: "tool-call"; toolName: string };

export type StopConditionInput = { steps: { content?: readonly unknown[] }[] };

export type AgentRuntime = {
  agent: Agent;
  memory: Memory;
  toolLoader: McpToolLoader;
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
  agentRuntime: AgentRuntime;
  reply: AgentReplyRequest;
  emit: (event: AgentStreamEvent) => void;
};

/** What the reply did, plus the text it said and what it can be checked against. */
export type ReplySummary = {
  toolsUsed: string[];
  asked: boolean;
  drafted: boolean;
  answer: string;
  evidence: string[];
};

export type ReplyNotice = { reason: "step-limit" | "output-limit" | "no-answer"; text: string };

export type ReplyOutcome = { end: AgentReplyEnd; notice: ReplyNotice | null };

/** The token counts worth logging; the provider's raw usage is left out. */
export type ReplyUsage = { inputTokens?: number; outputTokens?: number; cachedInputTokens?: number };

export type MemoryStorage = MastraCompositeStore;

/** `model` and `storage` replace Claude and Postgres in unit tests. */
export type RuntimeOptions = { config: Config; logger: Logger; model?: MastraModelConfig; storage?: MemoryStorage };

export type AnswerCheck = {
  answer: string;
  evidence: string[];
  conversationType: ConversationType;
  conversationId: string;
  logger: Logger;
  emit: (event: AgentStreamEvent) => void;
};

export type ConversationEvidenceRequest = { memory: Memory; conversationId: string; userId: string; logger: Logger };
