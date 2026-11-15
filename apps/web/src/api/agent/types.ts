import type { AgentStreamEvent } from "@spiich/shared";

export type AgentReplyOptions = {
  conversationId: string;
  text: string;
  onAgentEvent: (event: AgentStreamEvent) => void;
  abortSignal?: AbortSignal;
};

export type ParsedEvents = { events: AgentStreamEvent[]; incompleteBlock: string };
