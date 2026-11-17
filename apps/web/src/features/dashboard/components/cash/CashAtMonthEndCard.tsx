import { useQuery } from "@tanstack/react-query";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { AreaTrendChart } from "@/components/charts/AreaTrendChart.tsx";
import { formatSignedMoney } from "@/lib/money/formatSignedMoney.ts";
import {
  CASH_AT_END_SERIES,
  CASH_CHART_HEIGHT,
  CHART_SKELETON_ROWS,
  CHART_X_KEY,
  TREND_MONTHS,
} from "../../constants.ts";
import { buildTrendChartRows } from "../../utils/buildTrendChartRows.ts";
import { calculateCashChange } from "../../utils/calculateCashChange.ts";
import { formatMonthLabel } from "../../utils/formatMonthLabel.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";

export const CashAtMonthEndCard = () => {
  const { data: trends, isPending, isError } = useQuery(dashboardQueries.trends(TREND_MONTHS));

  const months = trends?.months ?? [];
  const cashChange = calculateCashChange(months);

  return (
    <DashboardCard title="Cash at month end">
      <CardStatus label="cash" isPending={isPending} isError={isError} skeletonRows={CHART_SKELETON_ROWS}>
        <AreaTrendChart
          label="Cash in the bank at the end of each month, up to today"
          rows={buildTrendChartRows(months)}
          xKey={CHART_X_KEY}
          series={CASH_AT_END_SERIES}
          height={CASH_CHART_HEIGHT}
        />
        {cashChange && months[0] ? (
          <p className="text-xs text-text-muted">
            {formatSignedMoney(cashChange)} since the end of {formatMonthLabel(months[0].month)}
          </p>
        ) : null}
      </CardStatus>
    </DashboardCard>
  );
};
