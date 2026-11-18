import { fieldClassName } from "@/components/primitives/fieldClassName.ts";
import { ACCOUNT_TYPE_GROUPS } from "@/lib/accounts/constants.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import type { AccountSelectProps } from "../../types.ts";

export const AccountSelect = ({ accounts, className, ...props }: AccountSelectProps) => (
  <select className={mergeClassNames(fieldClassName, className)} {...props}>
    <option value="">Choose account…</option>
    {ACCOUNT_TYPE_GROUPS.map((group) => (
      <optgroup key={group.type} label={group.label}>
        {accounts
          .filter((account) => account.type === group.type && !account.archived)
          .map((account) => (
            <option key={account.id} value={account.id}>
              {account.code} · {account.name}
            </option>
          ))}
      </optgroup>
    ))}
  </select>
);
