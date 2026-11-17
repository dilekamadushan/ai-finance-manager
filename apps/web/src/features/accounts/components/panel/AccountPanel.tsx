import { X } from "lucide-react";
import { Link } from "react-router";
import { AccountName } from "@/components/common/AccountName.tsx";
import { Button } from "@/components/ui/Button.tsx";
import { buildLedgerPath } from "@/features/reports/index.ts";
import type { AccountPanelProps } from "../../types.ts";
import { AccountForm } from "./AccountForm.tsx";
import { ArchiveAccount } from "./ArchiveAccount.tsx";

/** The side panel: a new account's form, or an account's balance, form and archive control. */
export const AccountPanel = ({ account, accounts, onClose }: AccountPanelProps) => {
  const parent = accounts.find((candidate) => candidate.id === account?.parentId);

  return (
    <aside aria-label="Account details" className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6">
      <header className="flex items-start justify-between gap-3">
        {account ? (
          <div className="flex flex-col gap-1">
            <AccountName
              code={account.code}
              name={account.name}
              type={account.type}
              className="text-lg font-semibold"
            />
            {parent ? (
              <span className="text-sm text-text-muted">
                Sub-account of {parent.code} · {parent.name}
              </span>
            ) : null}
          </div>
        ) : (
          <h2 className="text-lg font-semibold">Add account</h2>
        )}
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
          <X aria-hidden="true" className="size-4" />
        </Button>
      </header>
      {account ? (
        <Link to={buildLedgerPath(account.id)} className="text-sm font-medium text-link">
          See its lines and balance in the ledger →
        </Link>
      ) : null}
      <AccountForm key={account?.id ?? "new"} account={account} accounts={accounts} onSaved={onClose} />
      {account ? <ArchiveAccount account={account} /> : null}
    </aside>
  );
};
