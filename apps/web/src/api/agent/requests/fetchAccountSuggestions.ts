import { HTTP_STATUS } from "@spiich/shared";
import { ApiError } from "../../http/ApiError.ts";
import { startConversation } from "./startConversation.ts";
import { streamAgentReply } from "./streamAgentReply.ts";
import type { SuggestionReply } from "../types.ts";

/** Asks the AI which accounts a description goes to: a new suggestion conversation, then one streamed reply. */
export const fetchAccountSuggestions = async (description: string, abortSignal: AbortSignal) => {
  const conversation = await startConversation("suggestion", abortSignal);
  const suggestionReply: SuggestionReply = { lines: [], error: null };

  await streamAgentReply({
    conversationId: conversation.id,
    text: description,
    abortSignal,
    onAgentEvent: (event) => {
      if (event.type === "suggestion") suggestionReply.lines = event.lines;

      // The stream already answered 200, so a failure inside it becomes an ApiError like any other.
      if (event.type === "error") {
        suggestionReply.error = new ApiError({
          title: event.message,
          status: HTTP_STATUS.internalError,
          correlationId: event.correlationId ?? undefined,
        });
      }
    },
  });

  if (suggestionReply.error) throw suggestionReply.error;

  return suggestionReply.lines;
};
