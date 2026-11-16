import { useQuery } from "@tanstack/react-query";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";
import { AccountGroup } from "./AccountGroup.tsx";
import { BalanceRow } from "./BalanceRow.tsx";

/** Assets, liabilities and equity in plain words, with profit not yet closed shown as owner's money. */
export const AccountsAtAGlance = () => {
  const { data: accounts, isPending, isError } = useQuery(dashboardQueries.accounts());

  return (
    <DashboardCard
      title="Accounts at a glance"
      aside={<span className="text-xs text-text-muted">Balance today · change this month</span>}
    >
      <CardStatus label="the accounts" isPending={isPending} isError={isError}>
        {accounts ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <AccountGroup title="What you have" accounts={accounts.assets} />
            <AccountGroup title="What you owe" accounts={accounts.liabilities} />
            <AccountGroup
              title="Owner's money"
              accounts={accounts.equity}
              extra={
                <BalanceRow
                  label="Profit so far"
                  balance={accounts.profitSoFar.balance}
                  change={accounts.profitSoFar.change}
                />
              }
            />
          </div>
        ) : null}
      </CardStatus>
    </DashboardCard>
  );
};
