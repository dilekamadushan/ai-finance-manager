import { CUT_OFF_TEXT, FINISH_REASONS, LIMIT_REACHED_TEXT, NO_ANSWER_TEXT } from "../constants.ts";
import type { ReplyOutcome, ReplySummary } from "../types.ts";

const hasNoAnswer = (summary: ReplySummary, finishReason: string | undefined) =>
  finishReason === FINISH_REASONS.contentFilter || (!summary.answer.trim() && !summary.drafted && !summary.suggested);

/** How the reply ended, plus the note to add when it didn't end in a usable answer. */
export const decideReplyEnd = (summary: ReplySummary, finishReason: string | undefined): ReplyOutcome => {
  if (summary.asked) return { end: "asked", notice: null };

  if (summary.suggested) return { end: "answered", notice: null };

  if (finishReason === FINISH_REASONS.toolCalls) {
    return { end: "limit", notice: { reason: "step-limit", text: LIMIT_REACHED_TEXT } };
  }

  if (finishReason === FINISH_REASONS.length) {
    return { end: "limit", notice: { reason: "output-limit", text: CUT_OFF_TEXT } };
  }

  if (hasNoAnswer(summary, finishReason)) {
    return { end: "answered", notice: { reason: "no-answer", text: NO_ANSWER_TEXT } };
  }

  return { end: "answered", notice: null };
};
