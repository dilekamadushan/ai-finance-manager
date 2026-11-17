import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { entryFormSchema } from "../../entryFormSchema.ts";
import { useEntryTotals } from "../../hooks/useEntryTotals.ts";
import { useSaveEntry } from "../../hooks/useSaveEntry.ts";
import type { EntryFormProps, EntryFormValues } from "../../types.ts";
import { BalanceStatus } from "./BalanceStatus.tsx";
import { EntryDetailsFields } from "./EntryDetailsFields.tsx";
import { EntryFormActions } from "./EntryFormActions.tsx";
import { EntryFormHeading } from "./EntryFormHeading.tsx";
import { EntryLines } from "./EntryLines.tsx";
import { ExchangeRateField } from "./ExchangeRateField.tsx";

export const EntryForm = ({ initialValues, accounts, suggestedByAi }: EntryFormProps) => {
  const { control, register, handleSubmit, formState, setError } = useForm<EntryFormValues>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: initialValues,
  });
  const { saveEntry, isSaving, savedDraftNumber } = useSaveEntry({
    handleSubmit,
    isDirty: formState.isDirty,
    setError,
  });
  const totals = useEntryTotals(control);

  const form = { control, register, errors: formState.errors };

  return (
    <form
      noValidate
      onSubmit={(event) => void saveEntry(true)(event)}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6"
    >
      <EntryFormHeading suggestedByAi={suggestedByAi} />
      <EntryDetailsFields form={form} />
      <ExchangeRateField form={form} debits={totals.debits} />
      <EntryLines form={form} accounts={accounts} />
      <BalanceStatus {...totals} />
      <EntryFormActions
        isSaving={isSaving}
        canPost={totals.isBalanced}
        savedDraftNumber={savedDraftNumber}
        onSaveDraft={(event) => void saveEntry(false)(event)}
      />
    </form>
  );
};
