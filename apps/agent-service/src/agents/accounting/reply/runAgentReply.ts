import type { AgentStreamEvent } from "@spiich/shared";
import { getTodayIsoDate } from "@spiich/shared";
import { readConversationType } from "../setup/readConversationType.ts";
import { decideReplyEnd } from "./decideReplyEnd.ts";
import { readPlainTextQuestion } from "./readPlainTextQuestion.ts";
import { prepareToolCallChoiceForLastStep } from "../../shared/limits/prepareToolCallChoiceForLastStep.ts";
import { shouldStopAfterTurnEndingTool } from "./shouldStopAfterTurnEndingTool.ts";
import { loadConversationEvidence } from "../verify/loadConversationEvidence.ts";
import { buildToolEvidence } from "../verify/buildToolEvidence.ts";
import { buildUserEvidence } from "../verify/buildUserEvidence.ts";
import { verifyAnswerClaims } from "../verify/verifyAnswerClaims.ts";
import { verifySuggestedAccounts } from "../verify/verifySuggestedAccounts.ts";
import { SUGGEST_ACCOUNTS_TOOL } from "../tools/constants.ts";
import { mapMastraChunkToStreamEvents } from "../../../mappers/mapMastraChunkToStreamEvents.ts";
import { readToolFailure } from "../../../mappers/readToolFailure.ts";
import type { ChunkLike } from "../../shared/types.ts";
import type { AgentReplyResult, AgentReplyRun, ReplySummary, ReplyUsage } from "../types.ts";

const summarizeUsage = ({ inputTokens, outputTokens, cachedInputTokens }: ReplyUsage) => ({
  inputTokens,
  outputTokens,
  cachedInputTokens,
});

const recordEvent = (summary: ReplySummary, event: AgentStreamEvent) => {
  if (event.type === "text") summary.answer += event.delta;

  if (event.type === "question") summary.asked = true;

  if (event.type === "draft") summary.drafted = true;

  if (event.type === "suggestion") summary.suggested = true;

  if (event.type === "tool" && event.status === "started") summary.toolsUsed.push(event.name);
};

/** Streams one reply; the result says how it ended and the id it was saved under, which the user's rating refers to. */
export const runAgentReply = async ({
  accountingAgentRuntime,
  reply,
  emit,
}: AgentReplyRun): Promise<AgentReplyResult> => {
  const { agent, memory, verifyClaims, limits, logger } = accountingAgentRuntime;

  const startedAt = Date.now();

  const agentActivityStream = await agent.stream(reply.text, {
    memory: { resource: reply.userId, thread: reply.conversationId },
    requestContext: reply.requestContext,
    abortSignal: reply.abortSignal,
    // Always together: stopWhen alone would drop the step limit.
    maxSteps: limits.maxSteps,
    stopWhen: [shouldStopAfterTurnEndingTool],
    prepareStep: prepareToolCallChoiceForLastStep(limits.maxSteps),
    modelSettings: { maxOutputTokens: limits.maxOutputTokens, maxRetries: limits.modelMaxRetries },
  });

  const summary: ReplySummary = {
    toolsUsed: [],
    asked: false,
    drafted: false,
    suggested: false,
    answer: "",
    evidence: [buildUserEvidence(reply.text), `today is ${getTodayIsoDate()}`],
  };

  for await (const chunk of agentActivityStream.fullStream as AsyncIterable<ChunkLike>) {
    // Mastra reports a failed model call as a chunk,
    if (chunk.type === "error") throw chunk.payload?.error;

    const toolFailure = readToolFailure(chunk);

    // Handled: the model sees the reason and carries on, so the reply still answers.
    if (toolFailure) logger.warn({ conversationId: reply.conversationId, ...toolFailure }, "tool call failed");

    // Only what a tool returned backs a claim; a failure's message and suggest_accounts echo the model's own input.
    if (chunk.type === "tool-result" && !toolFailure && chunk.payload?.toolName !== SUGGEST_ACCOUNTS_TOOL) {
      summary.evidence.push(buildToolEvidence(String(chunk.payload?.toolName), chunk.payload?.result));
    }

    mapMastraChunkToStreamEvents(chunk).forEach((event) => {
      const checkedEvent = verifySuggestedAccounts({
        event,
        evidence: summary.evidence,
        conversationId: reply.conversationId,
        logger,
      });

      recordEvent(summary, checkedEvent);
      emit(checkedEvent);
    });
  }

  const conversationType = readConversationType(reply.requestContext);
  const plainTextQuestion = readPlainTextQuestion(summary, conversationType);

  // The prompt says every question goes through ask_user; when the model asks in plain text anyway, treat it as asked.
  if (plainTextQuestion) {
    logger.warn({ conversationId: reply.conversationId }, "agent asked in plain text instead of ask_user");

    summary.asked = true;
    emit({ type: "question", question: plainTextQuestion, options: [] });
  }

  const finishReason = await agentActivityStream.finishReason;
  const { end, notice } = decideReplyEnd(summary, finishReason);

  const conversationEvidence = await loadConversationEvidence({
    memory,
    conversationId: reply.conversationId,
    userId: reply.userId,
    logger,
  });

  if (notice) {
    logger.warn(
      { conversationId: reply.conversationId, reason: notice.reason, finishReason, ...limits },
      "agent reply unfinished"
    );

    emit({ type: "text", delta: notice.text });
  }

  // Last before done: the answer and any limit note are complete, so the warning sits under all of it.
  const verification = await verifyAnswerClaims({
    answer: summary.answer,
    evidence: [...summary.evidence, ...conversationEvidence],
    conversationId: reply.conversationId,
    verifyClaims,
    run: { limits, abortSignal: reply.abortSignal },
    logger,
    emit,
  });

  logger.info(
    {
      conversationId: reply.conversationId,
      end,
      toolsUsed: summary.toolsUsed,
      drafted: summary.drafted,
      verification: verification?.status ?? "backed",
      usage: summarizeUsage(await agentActivityStream.usage),
      durationMs: Date.now() - startedAt,
    },
    "agent reply finished"
  );

  return { end, messageId: agentActivityStream.messageId, verification };
};
