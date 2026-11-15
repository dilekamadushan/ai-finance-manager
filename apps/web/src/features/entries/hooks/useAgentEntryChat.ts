import { useCallback, useEffect, useRef, useState } from "react";
import { useStartConversationMutation } from "@/api/agent/hooks/useStartConversationMutation.ts";
import { useStreamAgentReplyMutation } from "@/api/agent/hooks/useStreamAgentReplyMutation.ts";
import { applyAgentEvent } from "../utils/applyAgentEvent.ts";
import { THINKING_STATUS_TEXT } from "../constants.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";

/**
 * One AI entry conversation: starts it on the first message, streams each reply into the panel, and puts a saved
 * draft into the form. The conversation lives in the store
 */
export const useAgentEntryChat = () => {
  const conversationId = useEntryDraftStore((state) => state.conversationId);
  const messages = useEntryDraftStore((state) => state.messages);

  const setConversationId = useEntryDraftStore((state) => state.setConversationId);
  const addMessage = useEntryDraftStore((state) => state.addMessage);
  const updateReply = useEntryDraftStore((state) => state.updateReply);
  const applyAiDraft = useEntryDraftStore((state) => state.applyAiDraft);

  const startConversationMutation = useStartConversationMutation();

  const streamReplyMutation = useStreamAgentReplyMutation();

  const [agentStatus, setAgentStatus] = useState<string | null>(null);
  const [replyErrorMessage, setReplyErrorMessage] = useState<string | null>(null);
  const replyAbortController = useRef<AbortController | null>(null);

  // Leaving the page stops the reply, so the server stops the model and its tools too.
  useEffect(() => () => replyAbortController.current?.abort(), []);

  const sendMessageAndStreamReply = useCallback(
    async (text: string) => {
      setReplyErrorMessage(null);

      addMessage({ role: "user", text, question: null });
      setAgentStatus(THINKING_STATUS_TEXT);

      replyAbortController.current = new AbortController();

      try {
        const activeConversationId = conversationId ?? (await startConversationMutation.mutateAsync()).id;

        setConversationId(activeConversationId);

        await streamReplyMutation.mutateAsync({
          conversationId: activeConversationId,
          text,
          abortSignal: replyAbortController.current.signal,
          onAgentEvent: (event) =>
            applyAgentEvent(event, { updateReply, setAgentStatus, setReplyErrorMessage, applyAiDraft }),
        });
      } catch {
        // Shown through the mutations' error state (e.g. AI unavailable); nothing else to do here.
      } finally {
        setAgentStatus(null);
      }
    },
    [
      conversationId,
      startConversationMutation,
      streamReplyMutation,
      setConversationId,
      addMessage,
      updateReply,
      applyAiDraft,
    ]
  );

  return {
    messages,
    sendMessageAndStreamReply,
    agentStatus,
    replyErrorMessage,
    requestError: startConversationMutation.error ?? streamReplyMutation.error,
    isSending: startConversationMutation.isPending || streamReplyMutation.isPending,
  };
};
