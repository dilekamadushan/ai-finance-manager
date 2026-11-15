import type { ComponentProps, MouseEvent } from "react";
import type { Control, FieldErrors, UseFormHandleSubmit, UseFormRegister, UseFormSetError } from "react-hook-form";
import type { Account, ChatMessage, JournalEntry } from "@spiich/shared";
import type { ChangeReply } from "@/features/agent-chat/index.ts";
import type { z } from "zod";
import type { entryFormSchema } from "./entryFormSchema.ts";

export type EntryFormValues = z.infer<typeof entryFormSchema>;

export type EntryLineValues = EntryFormValues["lines"][number];

export type EntryMode = "ai" | "manual";

/**
 * The AI panel's conversation and the draftFormValues it produced, shared with the form. `aiDraftEntry` is the entry the agent
 * already saved, so posting it unchanged posts that entry instead of creating a second one.
 */
export type EntryDraftState = {
  conversationId: string | null;
  messages: ChatMessage[];
  draftFormValues: EntryFormValues | null;
  aiDraftEntry: JournalEntry | null;
  formResetKey: number;
  setConversationId: (conversationId: string) => void;
  addMessage: (message: ChatMessage) => void;
  updateReply: (changeReply: ChangeReply) => void;
  applyAiDraft: (entry: JournalEntry, values: EntryFormValues) => void;
  clearConversationAndDraft: () => void;
};

export type SaveCallbacksOptions = {
  shouldPost: boolean;
  openEntry: (entryId: string) => void;
  clearConversationAndDraft: () => void;
  setError: UseFormSetError<EntryFormValues>;
};

export type AccountSelectProps = ComponentProps<"select"> & { accounts: Account[] };

export type BalanceStatusProps = {
  debits: string;
  credits: string;
  difference: string;
  hasAmounts: boolean;
  isBalanced: boolean;
};

export type EntryFormProps = { initialValues: EntryFormValues; accounts: Account[]; suggestedByAi: boolean };

/** What the form's sections need from react-hook-form. */
export type EntryFormBindings = {
  control: Control<EntryFormValues>;
  register: UseFormRegister<EntryFormValues>;
  errors: FieldErrors<EntryFormValues>;
};

export type EntryFormBindingsProps = { form: EntryFormBindings };

export type EntryLinesProps = { form: EntryFormBindings; accounts: Account[] };

export type ExchangeRateFieldProps = { form: EntryFormBindings; debits: string };

export type EntryFormHeadingProps = { suggestedByAi: boolean };

/** `savedDraftNumber` is set while the AI's draft is unchanged: it is already saved, so there is nothing to save. */
export type EntryFormActionsProps = {
  isSaving: boolean;
  canPost: boolean;
  savedDraftNumber: string | null;
  onSaveDraft: (event: MouseEvent<HTMLButtonElement>) => void;
};

export type SaveEntryOptions = {
  handleSubmit: UseFormHandleSubmit<EntryFormValues>;
  isDirty: boolean;
  setError: UseFormSetError<EntryFormValues>;
};

export type LineEffectProps = { account: Account | undefined; debit: string; credit: string };
