import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS, buildReportPath } from "@/features/reports/index.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";

export const YearToDateCard = () => {
  const { data: summary, isPending, isError } = useQuery(dashboardQueries.summary());

  const yearToDate = summary?.yearToDate;

  return (
    <DashboardCard title="Year to date">
      <CardStatus label="the year so far" isPending={isPending} isError={isError}>
        {yearToDate ? (
          <>
            <dl className="flex flex-col text-sm">
              {[
                { label: "Revenue", amount: yearToDate.revenue },
                { label: "Expenses", amount: yearToDate.expenses },
                { label: "Net income", amount: yearToDate.netIncome },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex min-h-8 items-center justify-between border-b border-surface-muted"
                >
                  <dt className="text-text-muted">{row.label}</dt>
                  <dd className="font-semibold">
                    <Money amount={row.amount} />
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              to={buildReportPath(REPORT_PATHS.incomeStatement, { from: yearToDate.from, to: yearToDate.to })}
              className="text-sm font-semibold text-link"
            >
              Open the income statement →
            </Link>
          </>
        ) : null}
      </CardStatus>
    </DashboardCard>
  );
};
