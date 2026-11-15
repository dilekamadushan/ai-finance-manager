import type { ChatMessage } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { CONVERSATIONS_PATH } from "../constants.ts";

export const fetchConversationMessages = (conversationId: string) =>
  requestJson<ChatMessage[]>(`${CONVERSATIONS_PATH}/${conversationId}/messages`);
