import type { MessageFeedback } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { CONVERSATIONS_PATH } from "../constants.ts";
import type { MessageFeedbackOptions } from "../types.ts";

/** Rating again replaces the rating, so it is a PUT on the reply. */
export const saveMessageFeedback = ({ conversationId, messageId, feedback }: MessageFeedbackOptions) =>
  requestJson<MessageFeedback>(`${CONVERSATIONS_PATH}/${conversationId}/messages/${messageId}/feedback`, {
    method: "PUT",
    body: JSON.stringify(feedback),
  });
