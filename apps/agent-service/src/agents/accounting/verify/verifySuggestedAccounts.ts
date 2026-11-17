import type { AgentStreamEvent } from "@spiich/shared";
import type { SuggestionCheck } from "../types.ts";

/** A suggestion keeps only the accounts a tool returned in this reply, so the model can't invent an account. */
export const verifySuggestedAccounts = ({
  event,
  evidence,
  conversationId,
  logger,
}: SuggestionCheck): AgentStreamEvent => {
  if (event.type !== "suggestion") return event;

  const supportedLines = event.lines.filter((line) => evidence.some((item) => item.includes(line.accountId)));
  const droppedCount = event.lines.length - supportedLines.length;

  if (droppedCount > 0) logger.warn({ conversationId, droppedCount }, "suggested accounts not found in evidence");

  return { ...event, lines: supportedLines };
};
