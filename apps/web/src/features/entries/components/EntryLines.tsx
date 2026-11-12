import { useMemo } from "react";
import { useFieldArray, useWatch, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import type { Account } from "@spiich/shared";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button.tsx";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import { cn } from "@/lib/cn.ts";
import { MIN_LINES } from "../constants.ts";
import { emptyLine } from "../emptyLine.ts";
import type { EntryFormValues } from "../types.ts";
import { AccountSelect } from "./AccountSelect.tsx";
import { LineEffect } from "./LineEffect.tsx";

type EntryLinesProps = {
  form: {
    control: Control<EntryFormValues>;
    register: UseFormRegister<EntryFormValues>;
    errors: FieldErrors<EntryFormValues>;
  };
  accounts: Account[];
};

export const EntryLines = ({ form, accounts }: EntryLinesProps) => {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "lines" });
  const lines = useWatch({ control: form.control, name: "lines" });
  const accountsById = useMemo(() => new Map(accounts.map((account) => [account.id, account])), [accounts]);

  return (
    <div className="flex flex-col gap-3">
      <div className="hidden grid-cols-[minmax(0,1fr)_9rem_9rem_2.75rem] gap-3 px-1 text-xs font-medium tracking-wide text-text-muted uppercase md:grid">
        <span>Account</span>
        <span className="text-right">Debit</span>
        <span className="text-right">Credit</span>
        <span className="sr-only">Remove</span>
      </div>
      {fields.map((field, index) => {
        const lineErrors = form.errors.lines?.[index];
        return (
          <div key={field.id} className="flex flex-col gap-1 rounded-lg border border-border p-3 md:border-0 md:p-0">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,1fr)_9rem_9rem_2.75rem]">
              <AccountSelect
                accounts={accounts}
                aria-label={`Account, line ${index + 1}`}
                aria-invalid={Boolean(lineErrors?.accountId)}
                className="col-span-2 md:col-span-1"
                {...form.register(`lines.${index}.accountId`)}
              />
              <input
                aria-label={`Debit, line ${index + 1}`}
                aria-invalid={Boolean(lineErrors?.debit)}
                inputMode="decimal"
                placeholder="0.00"
                className={cn(fieldClassName, "text-right tabular-nums")}
                {...form.register(`lines.${index}.debit`)}
              />
              <input
                aria-label={`Credit, line ${index + 1}`}
                aria-invalid={Boolean(lineErrors?.credit)}
                inputMode="decimal"
                placeholder="0.00"
                className={cn(fieldClassName, "text-right tabular-nums")}
                {...form.register(`lines.${index}.credit`)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove line ${index + 1}`}
                disabled={fields.length <= MIN_LINES}
                onClick={() => remove(index)}
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            </div>
            <div className="flex flex-wrap justify-between gap-2 px-1">
              <LineEffect
                account={accountsById.get(lines[index]?.accountId ?? "")}
                debit={lines[index]?.debit ?? ""}
                credit={lines[index]?.credit ?? ""}
              />
              {lineErrors ? (
                <span role="alert" className="text-xs text-danger">
                  {lineErrors.accountId?.message ?? lineErrors.debit?.message ?? lineErrors.credit?.message}
                </span>
              ) : null}
            </div>
          </div>
        );
      })}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="self-start text-link"
        onClick={() => append(emptyLine())}
      >
        + Add line
      </Button>
    </div>
  );
};
