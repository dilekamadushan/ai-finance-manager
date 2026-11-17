import { useCallback } from "react";
import type { JournalEntry } from "@spiich/shared";
import { useAgentChat } from "@/features/agent-chat/index.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import { convertDraftToFormValues } from "../utils/convertDraftToFormValues.ts";

/** Add with AI: the shared agent chat, kept in the entries store, with the agent's draft going into the form. */
export const useAgentEntryChat = () => {
  const conversationId = useEntryDraftStore((state) => state.conversationId);
  const messages = useEntryDraftStore((state) => state.messages);
  const setConversationId = useEntryDraftStore((state) => state.setConversationId);
  const addMessage = useEntryDraftStore((state) => state.addMessage);
  const updateReply = useEntryDraftStore((state) => state.updateReply);
  const applyAiDraft = useEntryDraftStore((state) => state.applyAiDraft);

  const applyDraftToForm = useCallback(
    (entry: JournalEntry) => applyAiDraft(entry, convertDraftToFormValues(entry)),
    [applyAiDraft]
  );

  const chat = useAgentChat({
    conversationType: "entry",
    conversationId,
    onConversationStarted: setConversationId,
    addMessage,
    updateReply,
    onDraft: applyDraftToForm,
  });

  return { messages, conversationId, ...chat };
};
