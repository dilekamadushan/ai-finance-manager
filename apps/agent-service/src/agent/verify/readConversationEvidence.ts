import type { StoredMessage, StoredMessagePart } from "../../conversations/types.ts";

// The user's words and what tools returned can back a figure
const readPartEvidence = (message: StoredMessage, part: StoredMessagePart) => {
  if (message.role === "user" && part.type === "text") return part.text;

  if (part.type === "tool-invocation" && part.toolInvocation.state === "result") {
    return JSON.stringify(part.toolInvocation.result ?? null);
  }

  return null;
};

/** Earlier messages of the conversation as evidence: the user's text and every tool result. */
export const readConversationEvidence = (messages: StoredMessage[]) =>
  messages.flatMap((message) =>
    message.content.parts.map((part) => readPartEvidence(message, part)).filter((evidence) => evidence !== null)
  );
