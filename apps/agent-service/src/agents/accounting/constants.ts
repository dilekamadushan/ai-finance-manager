import type { ConversationType } from "@spiich/shared";

export const AGENT_ID = "tally-bookkeeper";
export const AGENT_NAME = "Tally";

/** The structured call that finds who a corrected entry is about. */
export const COUNTERPARTY_FINDER_ID = "tally-counterparty-finder";

export const MEMORY_LAST_MESSAGES = 20;

/** Mastra's built-in tool that updates the user profile; internal, so the UI doesn't show it as a step. */
export const HIDDEN_TOOLS: readonly string[] = ["updateWorkingMemory"];

/** Mastra's finish reasons for the last model call that change how a reply ends. */
export const FINISH_REASONS = { toolCalls: "tool-calls", length: "length", contentFilter: "content-filter" } as const;

export const CUT_OFF_TEXT =
  "\n\nMy answer was cut off because it got too long. Try asking for less at once, or fill in the form yourself.";

export const NO_ANSWER_TEXT = "I couldn't give an answer to that. Try rephrasing it, or fill in the form yourself.";

export const LIMIT_REACHED_TEXT =
  "I couldn't finish this within my limit of steps. Try saying it in one sentence, or fill in the form yourself.";

export const QUESTION_MARK = "?";

/** The space after a sentence's ".", "!" or "?"; splits "I can help. What was it for?" into its two sentences. */
export const SENTENCE_BREAK = /(?<=[.!?])\s+/;

/** The note after an answer whose figures aren't in the evidence; Add with AI is about to post, Ask AI only answers. */
export const UNSUPPORTED_FIGURES_TEXT: Record<ConversationType, string> = {
  entry: "Before you post, check these figures. I couldn't find them in your records:",
  chat: "I couldn't find these figures in your records, so double-check them:",
  suggestion: "I couldn't find these figures in your records:",
};
