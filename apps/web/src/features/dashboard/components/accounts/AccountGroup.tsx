import { buildLedgerPath } from "@/features/reports/index.ts";
import type { AccountGroupProps } from "../../types.ts";
import { BalanceRow } from "./BalanceRow.tsx";

export const AccountGroup = ({ title, accounts, extra }: AccountGroupProps) => (
  <div className="flex min-w-0 flex-col">
    <h3 className="mb-1 text-xs font-semibold tracking-wide text-text-muted uppercase">{title}</h3>
    {accounts.length === 0 && !extra ? <p className="text-sm text-text-muted">Nothing yet.</p> : null}
    {accounts.map((account) => (
      <BalanceRow
        key={account.accountId}
        label={`${account.code} ${account.name}`}
        balance={account.balance}
        change={account.change}
        to={buildLedgerPath(account.accountId)}
      />
    ))}
    {extra}
  </div>
);
