import type { AgentStreamEvent } from "@spiich/shared";
import { THINKING_STATUS_TEXT, TOOL_STATUS_TEXT } from "../constants.ts";
import { convertDraftToFormValues } from "./convertDraftToFormValues.ts";
import type { AgentEventActions } from "../types.ts";

/** Applies one streamed event to the panel (reply text, question, progress, error) and the form (the draft). */
export const applyAgentEvent = (event: AgentStreamEvent, actions: AgentEventActions) => {
  if (event.type === "text") {
    actions.setAgentStatus(null);
    actions.updateReply((reply) => ({ ...reply, text: reply.text + event.delta }));
  }

  if (event.type === "tool") {
    actions.setAgentStatus(
      event.status === "started" ? (TOOL_STATUS_TEXT[event.name] ?? THINKING_STATUS_TEXT) : THINKING_STATUS_TEXT
    );
  }

  if (event.type === "question") {
    const question = { question: event.question, options: event.options };

    actions.updateReply((reply) => ({ ...reply, text: reply.text || event.question, question }));
  }

  if (event.type === "draft") actions.applyAiDraft(event.entry, convertDraftToFormValues(event.entry));

  if (event.type === "error") {
    actions.setReplyErrorMessage(
      event.correlationId ? `${event.message} (reference ${event.correlationId})` : event.message
    );
  }

  if (event.type === "done" || event.type === "error") actions.setAgentStatus(null);
};
