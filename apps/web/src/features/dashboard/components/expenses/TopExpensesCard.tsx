import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { buildLedgerPath } from "@/features/reports/index.ts";
import { formatWholeMoney } from "@/lib/money/formatWholeMoney.ts";
import { mergeClassNames } from "@/lib/mergeClassNames.ts";
import { CHANGE_TONE_CLASSES } from "../../constants.ts";
import { calculateBarPercent } from "../../utils/calculateBarPercent.ts";
import { describeExpenseChange } from "../../utils/describeExpenseChange.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";

/** The biggest expenses this month so far, each against the same days of last month. */
export const TopExpensesCard = () => {
  const { data: accounts, isPending, isError } = useQuery(dashboardQueries.accounts());

  const topExpenses = accounts?.topExpenses ?? [];
  const largestAmount = topExpenses[0]?.amount ?? "0";

  return (
    <DashboardCard title="Where the money goes">
      <CardStatus label="expenses" isPending={isPending} isError={isError}>
        {topExpenses.length === 0 ? <p className="text-sm text-text-muted">No expenses this month yet.</p> : null}
        <ul className="flex flex-col gap-2.5">
          {topExpenses.map((expense) => {
            const change = describeExpenseChange(expense);

            return (
              <li key={expense.accountId}>
                <Link to={buildLedgerPath(expense.accountId)} className="flex flex-col gap-1 rounded-md text-sm">
                  <span className="flex justify-between gap-3">
                    <span className="truncate">{expense.name}</span>
                    <span className={mergeClassNames("shrink-0 tabular-nums", CHANGE_TONE_CLASSES[change.tone])}>
                      {formatWholeMoney(expense.amount)} · {change.text}
                    </span>
                  </span>
                  <span className="h-2.5 rounded-full bg-surface-muted">
                    <span
                      className="block h-2.5 rounded-full bg-info-text"
                      style={{ width: `${calculateBarPercent(expense.amount, largestAmount)}%` }}
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </CardStatus>
    </DashboardCard>
  );
};
