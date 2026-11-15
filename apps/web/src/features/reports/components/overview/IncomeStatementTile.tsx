import { useQuery } from "@tanstack/react-query";
import { reportQueries } from "@/api/reports/index.ts";
import { Money } from "@/components/common/Money.tsx";
import { REPORT_PATHS } from "../../constants.ts";
import { ReportTile } from "./ReportTile.tsx";
import { TileFigure } from "./TileFigure.tsx";

export const IncomeStatementTile = () => {
  const { data: incomeStatement, isPending, isError } = useQuery(reportQueries.incomeStatement({}));

  return (
    <ReportTile title="Income statement" to={REPORT_PATHS.incomeStatement} caption="Net income, this month">
      <TileFigure label="income statement" isPending={isPending} isError={isError}>
        {incomeStatement ? (
          <>
            <span className="text-2xl font-semibold">
              <Money amount={incomeStatement.netIncome} />
            </span>
            <span className="text-sm text-text-muted">
              Revenue <Money amount={incomeStatement.revenue.total} /> · Expenses{" "}
              <Money amount={incomeStatement.expenses.total} />
            </span>
          </>
        ) : null}
      </TileFigure>
    </ReportTile>
  );
};
