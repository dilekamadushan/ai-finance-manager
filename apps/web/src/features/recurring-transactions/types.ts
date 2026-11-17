import type { Account, RecurringTransaction } from "@spiich/shared";
import type { Control, FieldErrors, UseFormRegister, UseFormSetError } from "react-hook-form";
import type { z } from "zod";
import type { recurringFormSchema } from "./recurringFormSchema.ts";

export type RecurringFormValues = z.infer<typeof recurringFormSchema>;

/** What the recurring form's own fields need from react-hook-form. */
export type RecurringFormBindings = {
  control: Control<RecurringFormValues>;
  register: UseFormRegister<RecurringFormValues>;
  errors: FieldErrors<RecurringFormValues>;
};

export type RecurringTableProps = { recurringTransactions: RecurringTransaction[] };

/** `recurring transaction` is null when adding one. */
export type RecurringFormProps = {
  recurringTransaction: RecurringTransaction | null;
  accounts: Account[];
  onSaved: () => void;
};

export type ScheduleFieldsProps = { form: RecurringFormBindings };

export type PauseResumeProps = { recurringTransaction: RecurringTransaction };

export type SaveRecurringOptions = {
  recurringTransaction: RecurringTransaction | null;
  setError: UseFormSetError<RecurringFormValues>;
  onSaved: () => void;
};
