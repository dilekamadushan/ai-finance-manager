import type { AgentResult, ChatMessage } from "@spiich/shared";
import { ASK_USER_TOOL, SEARCH_TRANSACTIONS_TOOL } from "../agent/tools/constants.ts";
import type { StoredMessage, StoredMessagePart, StoredToolInvocation } from "../conversations/types.ts";
import { readAgentQuestion } from "./readAgentQuestion.ts";
import { readTransactionsResult } from "./readTransactionsResult.ts";

const isChatRole = (message: StoredMessage) => message.role === "user" || message.role === "assistant";

const readToolInvocation = (part: StoredMessagePart): StoredToolInvocation | null =>
  part.type === "tool-invocation" ? part.toolInvocation : null;

const readText = (parts: StoredMessagePart[]) => parts.map((part) => (part.type === "text" ? part.text : "")).join("");

const readQuestion = (invocations: StoredToolInvocation[]) => {
  const askUser = invocations.filter((invocation) => invocation.toolName === ASK_USER_TOOL).at(-1);

  return askUser ? readAgentQuestion(askUser.args) : null;
};

const readResults = (invocations: StoredToolInvocation[]) =>
  invocations
    .filter((invocation) => invocation.toolName === SEARCH_TRANSACTIONS_TOOL && invocation.state === "result")
    .map((invocation) => readTransactionsResult(invocation.result))
    .filter((result): result is AgentResult => result !== null);

const mapStoredMessage = (message: StoredMessage): ChatMessage => {
  const { parts } = message.content;
  const invocations = parts.map(readToolInvocation).filter((invocation) => invocation !== null);

  return {
    role: message.role === "user" ? "user" : "assistant",
    text: readText(parts),
    question: readQuestion(invocations),
    results: readResults(invocations),
  };
};

const hasContent = (message: ChatMessage) =>
  message.text.trim() !== "" || message.question !== null || message.results.length > 0;

// One reply can be stored as several assistant messages (one per step); the chat shows it as one bubble.
const mergeReplySteps = (messages: ChatMessage[], next: ChatMessage): ChatMessage[] => {
  const previous = messages.at(-1);

  if (previous?.role !== "assistant" || next.role !== "assistant") return [...messages, next];

  return [
    ...messages.slice(0, -1),
    {
      role: "assistant",
      text: previous.text + next.text,
      question: next.question ?? previous.question,
      results: [...previous.results, ...next.results],
    },
  ];
};

// A reply that only asked shows its question as the text, the same as a streamed one.
const fillQuestionText = (message: ChatMessage): ChatMessage => {
  if (message.text || !message.question) return message;

  return { ...message, text: message.question.question };
};

/** Stored Mastra messages as the chat shows them: user and assistant only, one bubble per reply. */
export const mapChatMessages = (stored: StoredMessage[]): ChatMessage[] =>
  stored.filter(isChatRole).map(mapStoredMessage).filter(hasContent).reduce(mergeReplySteps, []).map(fillQuestionText);
