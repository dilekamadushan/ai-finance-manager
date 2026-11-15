import { create } from "zustand";
import { updateLastReply } from "@/features/agent-chat/index.ts";
import type { EntryDraftState } from "../types.ts";

export const useEntryDraftStore = create<EntryDraftState>((set) => ({
  conversationId: null,
  messages: [],
  draftFormValues: null,
  aiDraftEntry: null,
  formResetKey: 0,
  setConversationId: (conversationId) => set({ conversationId }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  updateReply: (changeReply) => set((state) => ({ messages: updateLastReply(state.messages, changeReply) })),
  applyAiDraft: (aiDraftEntry, draftFormValues) =>
    set((state) => ({ aiDraftEntry, draftFormValues, formResetKey: state.formResetKey + 1 })),
  clearConversationAndDraft: () =>
    set((state) => ({
      conversationId: null,
      messages: [],
      draftFormValues: null,
      aiDraftEntry: null,
      formResetKey: state.formResetKey + 1,
    })),
}));
