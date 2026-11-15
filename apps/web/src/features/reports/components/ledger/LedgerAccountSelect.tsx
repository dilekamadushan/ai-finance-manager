import { useQuery } from "@tanstack/react-query";
import { accountQueries } from "@/api/accounts/accountQueries.ts";
import { FormField } from "@/components/common/FormField.tsx";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import type { LedgerAccountSelectProps } from "../../types.ts";

export const LedgerAccountSelect = ({ accountId, onChange }: LedgerAccountSelectProps) => {
  const { data: accounts } = useQuery(accountQueries.list());

  return (
    <FormField label="Account">
      <select className={fieldClassName} value={accountId ?? ""} onChange={(event) => onChange(event.target.value)}>
        <option value="">Choose an account</option>
        {accounts?.map((account) => (
          <option key={account.id} value={account.id}>
            {account.code} · {account.name}
          </option>
        ))}
      </select>
    </FormField>
  );
};
