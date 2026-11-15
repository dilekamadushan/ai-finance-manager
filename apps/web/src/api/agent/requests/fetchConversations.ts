import type { Conversation, ConversationType } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { CONVERSATIONS_PATH } from "../constants.ts";

export const fetchConversations = (conversationType: ConversationType) =>
  requestJson<Conversation[]>(`${CONVERSATIONS_PATH}?${new URLSearchParams({ type: conversationType })}`);
