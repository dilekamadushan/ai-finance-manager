import type { ComponentProps, MouseEvent } from "react";
import type { Control, FieldErrors, UseFormHandleSubmit, UseFormRegister, UseFormSetError } from "react-hook-form";
import type { Account, AgentQuestion, JournalEntry } from "@spiich/shared";
import type { z } from "zod";
import type { entryFormSchema } from "./entryFormSchema.ts";

export type EntryFormValues = z.infer<typeof entryFormSchema>;

export type EntryLineValues = EntryFormValues["lines"][number];

/** One message in the AI panel; `question` is set when the agent asked something and offers answers. */
export type AiMessage = { role: "user" | "assistant"; text: string; question: AgentQuestion | null };

export type EntryMode = "ai" | "manual";

/**
 * The AI panel's conversation and the draftFormValues it produced, shared with the form. `aiDraftEntry` is the entry the agent
 * already saved, so posting it unchanged posts that entry instead of creating a second one.
 */
export type EntryDraftState = {
  conversationId: string | null;
  messages: AiMessage[];
  draftFormValues: EntryFormValues | null;
  aiDraftEntry: JournalEntry | null;
  formResetKey: number;
  setConversationId: (conversationId: string) => void;
  addMessage: (message: AiMessage) => void;
  updateReply: (changeReply: (message: AiMessage) => AiMessage) => void;
  applyAiDraft: (entry: JournalEntry, values: EntryFormValues) => void;
  clearConversationAndDraft: () => void;
};

/** What a stream event can change in the panel and the form. */
export type AgentEventActions = {
  updateReply: (changeReply: (message: AiMessage) => AiMessage) => void;
  setAgentStatus: (agentStatus: string | null) => void;
  setReplyErrorMessage: (message: string | null) => void;
  applyAiDraft: (entry: JournalEntry, values: EntryFormValues) => void;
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

export type EntryFormActionsProps = {
  isSaving: boolean;
  canPost: boolean;
  onSaveDraft: (event: MouseEvent<HTMLButtonElement>) => void;
};

export type SaveEntryOptions = {
  handleSubmit: UseFormHandleSubmit<EntryFormValues>;
  isDirty: boolean;
  setError: UseFormSetError<EntryFormValues>;
};

export type AiChatMessageProps = { message: AiMessage; showOptions: boolean; onChooseOption: (option: string) => void };

/** `onSubmitMessage` returns whether the message was sent, so the input clears only then. */
export type AiMessageInputProps = { isSending: boolean; onSubmitMessage: (messageText: string) => boolean };

export type LineEffectProps = { account: Account | undefined; debit: string; credit: string };
