import type { StoredMessage, StoredMessagePart } from "../../../mappers/types.ts";
import { buildToolEvidence } from "./buildToolEvidence.ts";
import { buildUserEvidence } from "./buildUserEvidence.ts";

// The user's words and what tools returned can back a claim
const readPartEvidence = (message: StoredMessage, part: StoredMessagePart) => {
  if (message.role === "user" && part.type === "text") return buildUserEvidence(part.text);

  if (part.type === "tool-invocation" && part.toolInvocation.state === "result") {
    return buildToolEvidence(part.toolInvocation.toolName, part.toolInvocation.result);
  }

  return null;
};

/** Earlier messages of the conversation as evidence: the user's text and every tool result. */
export const readConversationEvidence = (messages: StoredMessage[]) =>
  messages.flatMap((message) =>
    message.content.parts.map((part) => readPartEvidence(message, part)).filter((evidence) => evidence !== null)
  );
