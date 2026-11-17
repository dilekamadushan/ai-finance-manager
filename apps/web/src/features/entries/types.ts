import type { ComponentProps, MouseEvent } from "react";
import type { Control, FieldErrors, UseFormHandleSubmit, UseFormRegister, UseFormSetError } from "react-hook-form";
import type { Account, AccountSuggestion, ChatMessage, JournalEntry } from "@spiich/shared";
import type { ChangeReply } from "@/features/agent-chat/index.ts";
import type { z } from "zod";
import type { entryFormSchema } from "./entryFormSchema.ts";

export type EntryFormValues = z.infer<typeof entryFormSchema>;

export type EntryLineValues = EntryFormValues["lines"][number];

export type EntryMode = "ai" | "manual";

/** The AI conversation and its draft, shared with the form; posting the unchanged draft posts that same entry. */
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

/** `suggestsAccounts` turns on the AI's account hint (the manual form only). */
export type EntryFormProps = {
  initialValues: EntryFormValues;
  accounts: Account[];
  suggestedByAi: boolean;
  suggestsAccounts: boolean;
};

export type AccountSuggestionsOptions = { control: Control<EntryFormValues>; enabled: boolean };

export type AccountSuggestionHintProps = {
  suggestedLines: AccountSuggestion[];
  accounts: Account[];
  isFinding: boolean;
  onApply: () => void;
};

/** What the form's sections need from react-hook-form. */
export type EntryFormBindings = {
  control: Control<EntryFormValues>;
  register: UseFormRegister<EntryFormValues>;
  errors: FieldErrors<EntryFormValues>;
};

/** `dateLabel` names the date field, e.g. "Starts on" for a recurring transaction. */
export type EntryFormBindingsProps = { form: EntryFormBindings; dateLabel?: string };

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
  accounts: Account[];
  isDirty: boolean;
  setError: UseFormSetError<EntryFormValues>;
};

export type LineEffectProps = { account: Account | undefined; debit: string; credit: string };

/** The AI's saved draft and the form as the user posts it. */
export type AccountCorrectionInput = { aiDraftEntry: JournalEntry; values: EntryFormValues; accounts: Account[] };
