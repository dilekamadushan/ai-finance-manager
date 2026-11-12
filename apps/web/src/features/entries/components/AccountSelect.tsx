import type { ComponentProps } from "react";
import type { Account, AccountType } from "@spiich/shared";
import { fieldClassName } from "@/components/ui/fieldClassName.ts";
import { cn } from "@/lib/cn.ts";

const GROUPS: { type: AccountType; label: string }[] = [
  { type: "asset", label: "Assets" },
  { type: "liability", label: "Liabilities" },
  { type: "equity", label: "Equity" },
  { type: "revenue", label: "Revenue" },
  { type: "expense", label: "Expenses" },
];

type AccountSelectProps = ComponentProps<"select"> & { accounts: Account[] };

export const AccountSelect = ({ accounts, className, ...props }: AccountSelectProps) => (
  <select className={cn(fieldClassName, className)} {...props}>
    <option value="">Choose account…</option>
    {GROUPS.map((group) => (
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
