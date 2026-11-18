import { useQuery } from "@tanstack/react-query";
import { accountQueries } from "@/api/accounts/accountQueries.ts";
import { FormField } from "@/components/common/FormField.tsx";
import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { ACCOUNT_TYPE_GROUPS } from "@/lib/accounts/constants.ts";
import type { LedgerAccountSelectProps } from "../../types.ts";

export const LedgerAccountSelect = ({ accountId, onChange }: LedgerAccountSelectProps) => {
  const { data: accounts } = useQuery(accountQueries.list());

  return (
    <FormField label="Account">
      <select className={fieldClassName} value={accountId ?? ""} onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose an account</option>
        {ACCOUNT_TYPE_GROUPS.map((group) => (
          <optgroup key={group.type} label={group.label}>
            {accounts
              ?.filter((account) => account.type === group.type)
              .map((account) => (
                <option key={account.id} value={account.id}>
                  {account.code} · {account.name}
                  {account.archived ? " (archived)" : ""}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </FormField>
  );
};
