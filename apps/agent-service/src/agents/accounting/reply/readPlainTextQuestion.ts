import type { ConversationType } from "@spiich/shared";
import { QUESTION_MARK, SENTENCE_BREAK } from "../constants.ts";
import type { ReplySummary } from "../types.ts";

/**
 * The question an Add with AI reply ended with in plain text instead of calling ask_user ("…What was it for?").
 * Null when the reply asked properly, saved a draft, is an Ask AI answer, or doesn't end with a question.
 */
export const readPlainTextQuestion = (summary: ReplySummary, conversationType: ConversationType): string | null => {
  const answer = summary.answer.trim();

  if (conversationType !== "entry" || summary.asked || summary.drafted) return null;

  if (!answer.endsWith(QUESTION_MARK)) return null;

  const sentences = answer.split(SENTENCE_BREAK);

  return sentences.at(-1) ?? null;
};
