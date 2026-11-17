import type {
  AccountCorrectionRequest,
  AccountSuggestion,
  AgentStreamEvent,
  MessageFeedbackRequest,
} from "@spiich/shared";
import type { ApiError } from "../http/ApiError.ts";

/** What a suggestion reply streamed: the suggested lines, or the error it ended with. */
export type SuggestionReply = { lines: AccountSuggestion[]; error: ApiError | null };

export type AgentReplyOptions = {
  conversationId: string;
  text: string;
  onAgentEvent: (event: AgentStreamEvent) => void;
  abortSignal?: AbortSignal;
};

export type AccountCorrectionOptions = { conversationId: string; correction: AccountCorrectionRequest };

export type MessageFeedbackOptions = { conversationId: string; messageId: string; feedback: MessageFeedbackRequest };
