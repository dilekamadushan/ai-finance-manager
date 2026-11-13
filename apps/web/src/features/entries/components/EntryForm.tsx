import { useCallback } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { BASE_CURRENCY, CURRENCIES } from "@spiich/shared";
import { useCreateEntry } from "@/api/entries/hooks/useCreateEntry.ts";
import { ApiError } from "@/api/http/ApiError.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { Button } from "@/components/ui/Button.tsx";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import { formatMoney } from "@/lib/money/formatMoney.ts";
import { multiplyAmount } from "@/lib/money/multiplyAmount.ts";
import { entryFormSchema } from "../entryFormSchema.ts";
import { useEntryTotals } from "../hooks/useEntryTotals.ts";
import { useEntryDraftStore } from "../store/useEntryDraftStore.ts";
import { buildEntryRequest } from "../buildEntryRequest.ts";
import { findFormField } from "../findFormField.ts";
import type { EntryFormValues } from "../types.ts";
import { BalanceStatus } from "./BalanceStatus.tsx";
import { EntryLines } from "./EntryLines.tsx";
import type { EntryFormProps } from "../types.ts";

export const EntryForm = ({ initialValues, accounts, suggestedByAi }: EntryFormProps) => {
  const navigate = useNavigate();
  const clearDraft = useEntryDraftStore((state) => state.clear);
  const createEntry = useCreateEntry();
  const { control, register, handleSubmit, formState, setError } = useForm<EntryFormValues>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: initialValues,
  });
  const totals = useEntryTotals(control);
  const currency = useWatch({ control, name: "currency" });
  const exchangeRate = useWatch({ control, name: "exchangeRate" });

  const submit = useCallback(
    (post: boolean) =>
      handleSubmit((values) =>
        createEntry.mutate(
          { request: buildEntryRequest(values), post, idempotencyKey: crypto.randomUUID() },
          {
            onSuccess: (entry) => {
              toast.success(`${post ? "Posted" : "Saved draft"} ${entry.number}`, {
                action: { label: "View", onClick: () => void navigate(`/transactions?selected=${entry.id}`) },
              });

              clearDraft();
            },
            onError: (error) => {
              const fieldErrors = error instanceof ApiError ? error.fieldErrors : [];

              fieldErrors.forEach(({ field, message }) => {
                const formField = findFormField(field);

                if (formField) setError(formField, { message });
              });

              toast.error(getErrorMessage(error));
            },
          }
        )
      ),
    [handleSubmit, createEntry, navigate, clearDraft, setError]
  );

  return (
    <form
      noValidate
      onSubmit={(event) => void submit(true)(event)}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">Journal entry</h2>
        {suggestedByAi ? (
          <span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-semibold text-accent-text">
            Draft · suggested by AI
          </span>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-[10rem_minmax(0,1fr)_9rem]">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Date
          <input
            type="date"
            className={fieldClassName}
            aria-invalid={Boolean(formState.errors.date)}
            {...register("date")}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Description
          <input
            className={fieldClassName}
            aria-invalid={Boolean(formState.errors.description)}
            {...register("description")}
          />
          {formState.errors.description ? (
            <span role="alert" className="text-xs font-normal text-danger">
              {formState.errors.description.message}
            </span>
          ) : null}
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Currency
          <select className={fieldClassName} {...register("currency")}>
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code === BASE_CURRENCY ? `${code} (base)` : code}
              </option>
            ))}
          </select>
        </label>
      </div>

      {currency !== BASE_CURRENCY ? (
        <div className="flex flex-wrap items-end gap-4 rounded-lg bg-surface-muted p-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Exchange rate · 1 {currency} in {BASE_CURRENCY}
            <input
              inputMode="decimal"
              className={fieldClassName}
              aria-invalid={Boolean(formState.errors.exchangeRate)}
              {...register("exchangeRate")}
            />
          </label>
          <p className="pb-3 text-sm text-text-muted">
            {formState.errors.exchangeRate?.message ??
              `Saved with the entry. Total ≈ ${formatMoney(multiplyAmount(totals.debits, exchangeRate))} in ${BASE_CURRENCY}.`}
          </p>
        </div>
      ) : null}

      <EntryLines form={{ control, register, errors: formState.errors }} accounts={accounts} />

      <BalanceStatus {...totals} />

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={createEntry.isPending}
          onClick={(event) => void submit(false)(event)}
        >
          Save as draft
        </Button>
        <Button type="submit" disabled={!totals.isBalanced || createEntry.isPending}>
          {createEntry.isPending ? "Posting…" : "Post entry"}
        </Button>
      </div>
    </form>
  );
};
