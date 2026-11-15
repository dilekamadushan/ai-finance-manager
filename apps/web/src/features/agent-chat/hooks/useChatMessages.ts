import { useCallback, useState } from "react";
import type { ChatMessage } from "@spiich/shared";
import { updateLastReply } from "../utils/updateLastReply.ts";
import type { ChangeReply } from "../types.ts";

/** One open chat's messages: its stored history first, then what is sent and streamed while it is open. */
export const useChatMessages = (initialMessages: ChatMessage[]) => {
  const [messages, setMessages] = useState(initialMessages);

  const addMessage = useCallback((message: ChatMessage) => setMessages((current) => [...current, message]), []);

  const updateReply = useCallback(
    (changeReply: ChangeReply) => setMessages((current) => updateLastReply(current, changeReply)),
    []
  );

  return { messages, addMessage, updateReply };
};
