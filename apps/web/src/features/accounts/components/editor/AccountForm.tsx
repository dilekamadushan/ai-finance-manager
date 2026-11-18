import { zodResolver } from "@hookform/resolvers/zod";
import { BASE_CURRENCY, CURRENCIES } from "@spiich/shared";
import { useForm, useWatch } from "react-hook-form";
import { FormField } from "@/components/common/FormField.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { ACCOUNT_TYPE_GROUPS, ACCOUNT_TYPE_LABELS } from "@/lib/accounts/constants.ts";
import { accountFormSchema } from "../../accountFormSchema.ts";
import { LOCKED_FIELD_HINT } from "../../constants.ts";
import type { AccountFormProps, AccountFormValues } from "../../types.ts";
import { useSaveAccount } from "../../hooks/useSaveAccount.ts";
import { listParentChoices } from "../../utils/listParentChoices.ts";

/** Adds an account, or edits one; the currency is set on creation, code and type lock once entries use it. */
export const AccountForm = ({ account, accounts, onSaved }: AccountFormProps) => {
  const { control, register, handleSubmit, formState, setError } = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: {
      code: account?.code ?? "",
      name: account?.name ?? "",
      type: account?.type ?? "asset",
      parentId: account?.parentId ?? "",
      currency: account?.currency ?? BASE_CURRENCY,
    },
  });
  const { saveAccount, isSaving } = useSaveAccount({ account, setError, onSaved });
  const type = useWatch({ control, name: "type" });

  const parentChoices = listParentChoices(accounts, { type, accountId: account?.id ?? null });
  const isLocked = account?.hasEntries === true;

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={handleSubmit(saveAccount)}>
      <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3">
        <FormField label="Code" error={formState.errors.code?.message}>
          <input className={fieldClassName} inputMode="numeric" disabled={isLocked} {...register("code")} />
        </FormField>
        <FormField label="Name" error={formState.errors.name?.message}>
          <input className={fieldClassName} {...register("name")} />
        </FormField>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <FormField label="Type" error={formState.errors.type?.message}>
          <select className={fieldClassName} disabled={isLocked} {...register("type")}>
            {ACCOUNT_TYPE_GROUPS.map((group) => (
              <option key={group.type} value={group.type}>
                {ACCOUNT_TYPE_LABELS[group.type]}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Currency" error={formState.errors.currency?.message}>
          <select className={fieldClassName} disabled={account !== null} {...register("currency")}>
            {CURRENCIES.map((currency) => (
              <option key={currency}>{currency}</option>
            ))}
          </select>
        </FormField>
      </div>
      {isLocked ? <p className="text-xs text-text-muted">Code and type: {LOCKED_FIELD_HINT}</p> : null}
      <FormField label="Parent account" error={formState.errors.parentId?.message}>
        <select className={fieldClassName} {...register("parentId")}>
          <option value="">None (top level)</option>
          {parentChoices.map((parent) => (
            <option key={parent.id} value={parent.id}>
              {parent.code} · {parent.name}
            </option>
          ))}
        </select>
      </FormField>
      <Button type="submit" className="self-end" disabled={isSaving}>
        {account ? "Save changes" : "Add account"}
      </Button>
    </form>
  );
};
