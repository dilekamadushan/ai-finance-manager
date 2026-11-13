import { create } from "zustand";
import type { EntryDraftState } from "../types.ts";

export const useEntryDraftStore = create<EntryDraftState>((set) => ({
  messages: [],
  draft: null,
  reasoning: null,
  version: 0,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  applyDraft: (draft, reasoning) => set((state) => ({ draft, reasoning, version: state.version + 1 })),
  clear: () => set((state) => ({ messages: [], draft: null, reasoning: null, version: state.version + 1 })),
}));
