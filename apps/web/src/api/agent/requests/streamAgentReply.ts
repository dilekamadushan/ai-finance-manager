import { readApiError } from "../../http/readApiError.ts";
import { sendRequest } from "../../http/sendRequest.ts";
import { CONVERSATIONS_PATH, STREAM_CUT_OFF_MESSAGE } from "../constants.ts";
import { parseSseEvents } from "../parseSseEvents.ts";
import type { AgentReplyOptions } from "../types.ts";

/**
 * Sends one message and hands each event of the SSE reply to `onAgentEvent` as it arrives.
 */
export const streamAgentReply = async ({ conversationId, text, onAgentEvent, abortSignal }: AgentReplyOptions) => {
  const response = await sendRequest(`${CONVERSATIONS_PATH}/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ text }),
    signal: abortSignal,
  });

  if (!response.ok || !response.body) throw await readApiError(response);

  const streamReader = response.body.pipeThrough(new TextDecoderStream()).getReader();

  let pendingText = "";
  let hasReplyEnded = false;

  for (let textChunk = await streamReader.read(); !textChunk.done; textChunk = await streamReader.read()) {
    const parsedEventStream = parseSseEvents(pendingText + textChunk.value);

    pendingText = parsedEventStream.incompleteBlock;

    parsedEventStream.events.forEach((event) => {
      hasReplyEnded = hasReplyEnded || event.type === "done" || event.type === "error";
      onAgentEvent(event);
    });
  }

  if (!hasReplyEnded) onAgentEvent({ type: "error", message: STREAM_CUT_OFF_MESSAGE, correlationId: null });
};
