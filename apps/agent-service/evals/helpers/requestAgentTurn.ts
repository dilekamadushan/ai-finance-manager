import type { AgentStreamEvent } from "@spiich/shared";
import { sendMessage, startConversation } from "../../tests/helpers/agentClient.ts";
import { MAX_ANSWERED_QUESTIONS } from "../constants.ts";
import type { AgentTurn, AgentTurnRequest } from "../types.ts";

const findQuestionOption = (events: AgentStreamEvent[]) =>
  events.flatMap((event) => (event.type === "question" ? event.options : []))[0];

const buildAgentTurn = (events: AgentStreamEvent[]): AgentTurn => {
  const text = events.flatMap((event) => (event.type === "text" ? [event.delta] : [])).join("");
  const draftEvent = events.filter((event) => event.type === "draft").at(-1);
  const suggestionEvent = events.filter((event) => event.type === "suggestion").at(-1);

  return {
    text,
    draft: draftEvent?.type === "draft" ? draftEvent.entry : null,
    suggestedLines: suggestionEvent?.type === "suggestion" ? suggestionEvent.lines : [],
    toolsUsed: events.flatMap((event) => (event.type === "tool" && event.status === "started" ? [event.name] : [])),
    resultKinds: events.flatMap((event) => (event.type === "result" ? [event.result.kind] : [])),
    asked: events.some((event) => event.type === "question"),
    hasUnsupportedClaims: events.some(
      (event) => event.type === "verification" && event.verification.status === "unbacked"
    ),
    log: `reply events: ${JSON.stringify(events)}`,
  };
};

/** Sends the request and its follow-ups in one new conversation; Add with AI's questions get their first option. */
export const requestAgentTurn = async ({
  stack,
  text,
  followUps = [],
  conversationType = "entry",
  answersQuestions = conversationType === "entry",
}: AgentTurnRequest) => {
  const conversation = await startConversation(stack.agentUrl, {}, conversationType);
  const events: AgentStreamEvent[] = [];

  for (const message of [text, ...followUps]) {
    const reply = await sendMessage({ baseUrl: stack.agentUrl, conversationId: conversation.id, text: message });
    let lastEvents = reply.events;

    events.push(...reply.events);

    for (let answered = 0; answersQuestions && answered < MAX_ANSWERED_QUESTIONS; answered += 1) {
      const option = findQuestionOption(lastEvents);

      if (!option) break;

      const answerReply = await sendMessage({ baseUrl: stack.agentUrl, conversationId: conversation.id, text: option });

      lastEvents = answerReply.events;
      events.push(...answerReply.events);
    }
  }

  return buildAgentTurn(events);
};
