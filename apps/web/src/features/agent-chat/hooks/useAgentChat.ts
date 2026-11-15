import { useCallback, useEffect, useRef, useState } from "react";
import { useStartConversationMutation, useStreamAgentReplyMutation } from "@/api/agent/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { isUnavailableError } from "@/api/http/isUnavailableError.ts";
import { THINKING_STATUS_TEXT } from "../constants.ts";
import { applyAgentEvent } from "../utils/applyAgentEvent.ts";
import type { AgentChatOptions } from "../types.ts";

/**
 * Sends messages in one conversation (starting it on the first message) and streams each reply into the given
 * message store. Used by Add with AI (type "entry") and Ask AI (type "chat").
 */
export const useAgentChat = ({
  conversationType,
  conversationId,
  onConversationStarted,
  addMessage,
  updateReply,
  onDraft,
}: AgentChatOptions) => {
  const startConversationMutation = useStartConversationMutation();
  const streamReplyMutation = useStreamAgentReplyMutation();
  const [agentStatus, setAgentStatus] = useState<string | null>(null);
  const [replyErrorMessage, setReplyErrorMessage] = useState<string | null>(null);
  const replyAbortController = useRef<AbortController | null>(null);
  const requestError = startConversationMutation.error ?? streamReplyMutation.error;
  const isAiUnavailable = isUnavailableError(requestError);
  const isSending = startConversationMutation.isPending || streamReplyMutation.isPending;

  // Leaving the page stops the reply, so the server stops the model and its tools too.
  useEffect(() => () => replyAbortController.current?.abort(), []);

  const sendMessageAndStreamReply = useCallback(
    async (text: string) => {
      setReplyErrorMessage(null);
      addMessage({ role: "user", text, question: null, results: [] });
      setAgentStatus(THINKING_STATUS_TEXT);

      // a reply still open is stopped before the next one starts.
      const abortController = new AbortController();

      replyAbortController.current?.abort();
      replyAbortController.current = abortController;

      try {
        let activeConversationId = conversationId;

        if (!activeConversationId) {
          activeConversationId = (await startConversationMutation.mutateAsync(conversationType)).id;
          onConversationStarted(activeConversationId);
        }

        await streamReplyMutation.mutateAsync({
          conversationId: activeConversationId,
          text,
          abortSignal: abortController.signal,
          onAgentEvent: (event) =>
            applyAgentEvent(event, { updateReply, setAgentStatus, setReplyErrorMessage, onDraft }),
        });
      } catch {
        // Shown through the mutations' error state (e.g. AI unavailable); nothing else to do here.
      } finally {
        setAgentStatus(null);
      }
    },
    [
      conversationType,
      conversationId,
      onConversationStarted,
      addMessage,
      updateReply,
      onDraft,
      startConversationMutation,
      streamReplyMutation,
    ]
  );

  const submitMessage = useCallback(
    (messageText: string) => {
      if (!messageText.trim() || isSending) return false;

      void sendMessageAndStreamReply(messageText.trim());

      return true;
    },
    [sendMessageAndStreamReply, isSending]
  );

  let errorMessage = replyErrorMessage;

  if (!errorMessage && requestError && !isAiUnavailable) errorMessage = getErrorMessage(requestError);

  return { submitMessage, agentStatus, errorMessage, isAiUnavailable, isSending };
};
