import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Link } from "react-router";
import { accountQueries } from "@/api/accounts/index.ts";
import { getErrorMessage } from "@/api/http/getErrorMessage.ts";
import { DelayedContent } from "@/components/common/DelayedContent.tsx";
import { ErrorState } from "@/components/common/ErrorState.tsx";
import { PageHeader } from "@/components/common/PageHeader.tsx";
import { SkeletonLayout } from "@/components/common/SkeletonLayout.tsx";
import { Button } from "@/components/primitives/Button.tsx";
import { REPORT_PATHS } from "@/features/reports/index.ts";
import { LIST_SKELETON_ROWS, NEW_ACCOUNT_PATH } from "../constants.ts";
import { useAccountFilters } from "../hooks/useAccountFilters.ts";
import { buildAccountTree } from "../utils/buildAccountTree.ts";
import { AccountsTable } from "./list/AccountsTable.tsx";
import { AccountsToolbar } from "./list/AccountsToolbar.tsx";

/** The chart of accounts as a tree by type, with search and archived accounts on request; each opens its own page. */
export const AccountsView = () => {
  const filters = useAccountFilters();
  const { data: accounts, isPending, isError, error, refetch } = useQuery(accountQueries.list());

  const shownAccounts = (accounts ?? []).filter((account) => filters.showArchived || !account.archived);
  const sections = buildAccountTree(shownAccounts, filters.search);
  const hasRows = sections.some((section) => section.rows.length > 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Accounts"
        description={
          <>
            Your chart of accounts. Archive an account to retire it; its history stays. Balances are in the{" "}
            <Link to={REPORT_PATHS.trialBalance} className="font-medium text-link">
              trial balance
            </Link>
            .
          </>
        }
        actions={
          <Button asChild>
            <Link to={NEW_ACCOUNT_PATH}>
              <Plus aria-hidden="true" className="size-4" />
              Add account
            </Link>
          </Button>
        }
      />
      <AccountsToolbar
        search={filters.search}
        showArchived={filters.showArchived}
        onSearchChange={filters.setSearch}
        onShowArchivedChange={filters.setShowArchived}
      />
      <section aria-label="Chart of accounts" className="overflow-hidden rounded-2xl border border-border bg-surface">
        {isPending ? (
          <DelayedContent>
            <SkeletonLayout label="Loading accounts" rows={LIST_SKELETON_ROWS} className="p-4" />
          </DelayedContent>
        ) : null}
        {isError ? (
          <ErrorState
            title="Couldn't load accounts"
            description={getErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        ) : null}
        {accounts && !hasRows ? (
          <p className="p-6 text-sm text-text-muted">No accounts match "{filters.search}".</p>
        ) : null}
        {hasRows ? <AccountsTable sections={sections} /> : null}
      </section>
    </div>
  );
};
