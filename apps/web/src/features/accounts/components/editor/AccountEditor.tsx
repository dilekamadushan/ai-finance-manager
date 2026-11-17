import type { Account } from "@spiich/shared";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router";
import { accountQueries } from "@/api/accounts/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { Breadcrumbs } from "@/components/common/Breadcrumbs.tsx";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { buildLedgerPath } from "@/features/reports/index.ts";
import { ACCOUNT_TYPE_LABELS } from "@/lib/accounts/constants.ts";
import { ACCOUNTS_PATH, EDITOR_SKELETON_ROWS } from "../../constants.ts";
import { AccountForm } from "./AccountForm.tsx";
import { ArchiveAccount } from "./ArchiveAccount.tsx";

const buildEditorTitle = (account: Account | null, accountId: string | undefined) => {
  if (account) return `${account.code} · ${account.name}`;

  return accountId ? "Account" : "Add account";
};

/** Adds an account (`/accounts/new`) or edits one (`/accounts/:accountId`) on its own page. */
export const AccountEditor = () => {
  const { accountId } = useParams();
  const navigate = useNavigate();
  const { data: accounts, isPending, error } = useQuery(accountQueries.list());

  const account = accounts?.find((candidate) => candidate.id === accountId) ?? null;
  const parent = accounts?.find((candidate) => candidate.id === account?.parentId) ?? null;
  const title = buildEditorTitle(account, accountId);
  const isMissing = Boolean(accounts && accountId && !account);

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumbs crumbs={[{ label: "Accounts", to: ACCOUNTS_PATH }, { label: title }]} />
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-bold">{title}</h1>
          {account ? (
            <p className="text-sm text-text-muted">
              {ACCOUNT_TYPE_LABELS[account.type]}
              {parent ? ` · Sub-account of ${parent.code} · ${parent.name}` : ""}
              {account.archived ? " · Archived" : ""}
            </p>
          ) : null}
        </div>
        {account ? (
          <Link to={buildLedgerPath(account.id)} className="text-sm font-medium text-link">
            See its lines and balance in the ledger →
          </Link>
        ) : null}
      </header>
      <section className="flex max-w-2xl flex-col gap-5 rounded-2xl border border-border bg-surface p-6">
        {isPending ? (
          <DelayedContent>
            <SkeletonLayout label="Loading the account" rows={EDITOR_SKELETON_ROWS} />
          </DelayedContent>
        ) : null}
        {error ? <ErrorState title="Couldn't load accounts" description={getErrorMessage(error)} /> : null}
        {isMissing ? (
          <ErrorState title="Account not found" description="It may belong to someone else, or the link is wrong." />
        ) : null}
        {accounts && !isMissing ? (
          <AccountForm
            key={account?.id ?? "new"}
            account={account}
            accounts={accounts}
            onSaved={() => void navigate(ACCOUNTS_PATH)}
          />
        ) : null}
        {account ? <ArchiveAccount account={account} /> : null}
      </section>
    </div>
  );
};
