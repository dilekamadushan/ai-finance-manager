import { create } from "zustand";
import type { AiMessage, EntryFormValues } from "../types.ts";

type EntryDraftState = {
  messages: AiMessage[];
  draft: EntryFormValues | null;
  reasoning: string | null;
  version: number;
  addMessage: (message: AiMessage) => void;
  applyDraft: (draft: EntryFormValues, reasoning: string) => void;
  clear: () => void;
};

/** Keeps the AI conversation and its draft while switching between AI and manual mode. */
export const useEntryDraftStore = create<EntryDraftState>((set) => ({
  messages: [],
  draft: null,
  reasoning: null,
  version: 0,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  applyDraft: (draft, reasoning) => set((state) => ({ draft, reasoning, version: state.version + 1 })),
  clear: () => set((state) => ({ messages: [], draft: null, reasoning: null, version: state.version + 1 })),
}));
