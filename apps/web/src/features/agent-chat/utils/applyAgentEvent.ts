import type { AgentStreamEvent } from "@spiich/shared";
import { AFTER_TOOL_TEXT, THINKING_STATUS_TEXT, TOOL_STEP_TEXT, VERIFYING_STATUS_TEXT } from "../constants.ts";
import type { AgentEventActions, ToolStatus } from "../types.ts";

const buildToolStatusText = (toolName: string, status: ToolStatus) => {
  const stepText = TOOL_STEP_TEXT[toolName];

  if (!stepText) return THINKING_STATUS_TEXT;

  if (status === "started") return stepText.started;

  return `${stepText[status]}${AFTER_TOOL_TEXT}`;
};

/** Applies one streamed event to the chat: text, question, found entries, status line, warning, error, draft. */
export const applyAgentEvent = (event: AgentStreamEvent, actions: AgentEventActions) => {
  if (event.type === "text") {
    actions.setAgentStatus(null);
    actions.updateReply((reply) => ({ ...reply, text: reply.text + event.delta }));
  }

  if (event.type === "tool") actions.setAgentStatus(buildToolStatusText(event.name, event.status));

  if (event.type === "question") {
    const question = { question: event.question, options: event.options };

    actions.updateReply((reply) => ({ ...reply, text: reply.text || event.question, question }));
  }

  if (event.type === "result") {
    actions.updateReply((reply) => ({ ...reply, results: [...reply.results, event.result] }));
  }

  if (event.type === "draft" && actions.onDraft) actions.onDraft(event.entry);

  if (event.type === "verifying") actions.setAgentStatus(VERIFYING_STATUS_TEXT);

  if (event.type === "verification") {
    const verification = event.verification;

    actions.updateReply((reply) => ({ ...reply, verification }));
  }

  if (event.type === "error") {
    actions.setReplyErrorMessage(
      event.correlationId ? `${event.message} (reference ${event.correlationId})` : event.message
    );
  }

  // The reply is saved now, so it has the id its rating refers to.
  if (event.type === "done" && event.messageId) {
    const messageId = event.messageId;

    actions.updateReply((reply) => ({ ...reply, id: messageId, feedback: null }));
  }

  if (event.type === "done" || event.type === "error") actions.setAgentStatus(null);
};
