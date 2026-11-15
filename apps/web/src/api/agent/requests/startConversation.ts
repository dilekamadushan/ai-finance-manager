import type { Conversation, ConversationType } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { CONVERSATIONS_PATH } from "../constants.ts";

export const startConversation = (conversationType: ConversationType) =>
  requestJson<Conversation>(CONVERSATIONS_PATH, { method: "POST", body: JSON.stringify({ type: conversationType }) });
