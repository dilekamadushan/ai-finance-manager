import { create } from "zustand";
import type { EntryDraftState } from "../types.ts";

export const useEntryDraftStore = create<EntryDraftState>((set) => ({
  conversationId: null,
  messages: [],
  draftFormValues: null,
  aiDraftEntry: null,
  formResetKey: 0,
  setConversationId: (conversationId) => set({ conversationId }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  // The agent's reply is created by its first event and then grows as more events arrive.
  updateReply: (changeReply) =>
    set((state) => {
      const lastMessage = state.messages.at(-1);
      const isReplying = lastMessage?.role === "assistant";
      const reply = isReplying ? lastMessage : { role: "assistant" as const, text: "", question: null };

      return { messages: [...(isReplying ? state.messages.slice(0, -1) : state.messages), changeReply(reply)] };
    }),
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
