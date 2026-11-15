import type { ChatMessage } from "@spiich/shared";
import type { ChangeReply } from "../types.ts";

const EMPTY_REPLY: ChatMessage = { role: "assistant", text: "", question: null, results: [] };

/** The agent's reply is created by its first event and then grows as more events arrive. */
export const updateLastReply = (messages: ChatMessage[], changeReply: ChangeReply): ChatMessage[] => {
  const lastMessage = messages.at(-1);

  if (lastMessage?.role === "assistant") return [...messages.slice(0, -1), changeReply(lastMessage)];

  return [...messages, changeReply(EMPTY_REPLY)];
};
