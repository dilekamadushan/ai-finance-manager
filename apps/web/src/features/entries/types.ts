import type { ComponentProps } from "react";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import type { Account } from "@spiich/shared";
import type { z } from "zod";
import type { entryFormSchema } from "./entryFormSchema.ts";

export type EntryFormValues = z.infer<typeof entryFormSchema>;

export type EntryLineValues = EntryFormValues["lines"][number];

export type AiMessage = { role: "user" | "assistant"; text: string; options: string[] };

export type EntryMode = "ai" | "manual";

export type EntryDraftState = {
  messages: AiMessage[];
  draft: EntryFormValues | null;
  reasoning: string | null;
  version: number;
  addMessage: (message: AiMessage) => void;
  applyDraft: (draft: EntryFormValues, reasoning: string) => void;
  clear: () => void;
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

export type EntryLinesProps = {
  form: {
    control: Control<EntryFormValues>;
    register: UseFormRegister<EntryFormValues>;
    errors: FieldErrors<EntryFormValues>;
  };
  accounts: Account[];
};

export type LineEffectProps = { account: Account | undefined; debit: string; credit: string };
