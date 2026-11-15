import type { Conversation } from "@spiich/shared";
import { requestJson } from "../../http/requestJson.ts";
import { CONVERSATIONS_PATH } from "../constants.ts";

export const startConversation = () =>
  requestJson<Conversation>(CONVERSATIONS_PATH, { method: "POST", body: JSON.stringify({ kind: "entry" }) });
