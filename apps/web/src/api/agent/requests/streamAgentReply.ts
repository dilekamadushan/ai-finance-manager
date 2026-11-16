import type { AgentStreamEvent } from "@spiich/shared";
import { readApiError } from "../../http/readApiError.ts";
import { readSseStream } from "../../http/readSseStream.ts";
import { sendRequest } from "../../http/sendRequest.ts";
import { CONVERSATIONS_PATH, STREAM_CUT_OFF_MESSAGE } from "../constants.ts";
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

  let hasReplyEnded = false;

  await readSseStream<AgentStreamEvent>(response, (event) => {
    hasReplyEnded = hasReplyEnded || event.type === "done" || event.type === "error";
    onAgentEvent(event);
  });

  if (!hasReplyEnded) onAgentEvent({ type: "error", message: STREAM_CUT_OFF_MESSAGE, correlationId: null });
};
