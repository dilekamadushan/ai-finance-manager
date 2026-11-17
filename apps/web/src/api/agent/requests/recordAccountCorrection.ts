import { readApiError } from "../../http/readApiError.ts";
import { sendRequest } from "../../http/sendRequest.ts";
import { CONVERSATIONS_PATH } from "../constants.ts";
import type { AccountCorrectionOptions } from "../types.ts";

/** Tells the AI which accounts the user posted its draft with; the answer has no body. */
export const recordAccountCorrection = async ({ conversationId, correction }: AccountCorrectionOptions) => {
  const response = await sendRequest(`${CONVERSATIONS_PATH}/${conversationId}/corrections`, {
    method: "POST",
    body: JSON.stringify(correction),
  });

  if (!response.ok) throw await readApiError(response);
};
