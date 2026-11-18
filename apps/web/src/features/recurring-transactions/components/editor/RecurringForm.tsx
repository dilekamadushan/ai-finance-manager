import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/primitives/Button.tsx";
import { BalanceStatus, EntryDetailsFields, EntryLines, useEntryTotals } from "@/features/entries/index.ts";
import { useSaveRecurringTransaction } from "../../hooks/useSaveRecurringTransaction.ts";
import { recurringFormSchema } from "../../recurringFormSchema.ts";
import type { RecurringFormProps, RecurringFormValues } from "../../types.ts";
import { buildRecurringFormValues } from "../../utils/buildRecurringFormValues.ts";
import { convertToEntryFormBindings } from "../../utils/convertToEntryFormBindings.ts";
import { ScheduleFields } from "./ScheduleFields.tsx";

/** The entry form's fields and lines, plus the schedule. It must balance, since every run's draft is posted as is. */
export const RecurringForm = ({ recurringTransaction, accounts, onSaved }: RecurringFormProps) => {
  const { control, register, handleSubmit, formState, setError } = useForm<RecurringFormValues>({
    resolver: zodResolver(recurringFormSchema),
    defaultValues: buildRecurringFormValues(recurringTransaction),
  });
  const form = { control, register, errors: formState.errors };
  const entryForm = convertToEntryFormBindings(form);
  const totals = useEntryTotals(entryForm.control);
  const { saveRecurringTransaction, isSaving } = useSaveRecurringTransaction({
    recurringTransaction,
    setError,
    onSaved,
  });

  return (
    <form noValidate className="flex flex-col gap-5" onSubmit={handleSubmit(saveRecurringTransaction)}>
      <EntryDetailsFields form={entryForm} dateLabel="Starts on" />
      <ScheduleFields form={form} />
      <EntryLines form={entryForm} accounts={accounts} />
      <BalanceStatus {...totals} />
      <p className="text-xs text-text-muted">
        Each run saves a draft for you to check and post, at the exchange rate on its date when not in the base
        currency. Changes apply from today on; drafts already saved stay.
      </p>
      <Button type="submit" className="self-end" disabled={isSaving || !totals.isBalanced}>
        {recurringTransaction ? "Save changes" : "Add recurring transaction"}
      </Button>
    </form>
  );
};
