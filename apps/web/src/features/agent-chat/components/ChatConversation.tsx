import { useCallback, useState } from "react";
import { useAgentChat } from "../hooks/useAgentChat.ts";
import { useChatMessages } from "../hooks/useChatMessages.ts";
import type { ChatConversationProps } from "../types.ts";
import { AiUnavailableNotice } from "./AiUnavailableNotice.tsx";
import { ChatThread } from "./ChatThread.tsx";

export const ChatConversation = ({
  openedConversationId,
  initialMessages,
  initialInputText,
  onConversationStarted,
}: ChatConversationProps) => {
  // Null for a new chat until its first message starts the conversation.
  const [conversationId, setConversationId] = useState(openedConversationId);
  const { messages, addMessage, updateReply } = useChatMessages(initialMessages);

  const keepStartedConversation = useCallback(
    (startedId: string) => {
      setConversationId(startedId);
      onConversationStarted(startedId);
    },
    [onConversationStarted]
  );

  const { submitMessage, agentStatus, errorMessage, isAiUnavailable, isSending } = useAgentChat({
    conversationType: "chat",
    conversationId,
    onConversationStarted: keepStartedConversation,
    addMessage,
    updateReply,
  });

  return (
    <ChatThread
      messages={messages}
      conversationId={conversationId}
      initialInputText={initialInputText}
      emptyHint="Ask about your finances, e.g. “When did we last pay rent?” or “Show this month’s software costs.”"
      inputLabel="Ask about your finances"
      inputPlaceholder="Ask about your finances…"
      agentStatus={agentStatus}
      errorMessage={errorMessage}
      notice={isAiUnavailable ? <AiUnavailableNotice /> : null}
      isSending={isSending}
      onSubmitMessage={submitMessage}
    />
  );
};
