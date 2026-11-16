import { BarLineChart } from "@/components/charts/BarLineChart.tsx";
import { CHART_X_KEY } from "../../constants.ts";
import type { TrendChartSwitchProps } from "../../types.ts";
import { buildExpenseChartData } from "../../utils/buildExpenseChartData.ts";
import { buildTrendChartRows } from "../../utils/buildTrendChartRows.ts";

/** The open tab's chart; the expense tab's series come from the accounts in the data. */
export const TrendChartSwitch = ({ activeTab, months }: TrendChartSwitchProps) => {
  if (!activeTab.series) {
    const { rows, series } = buildExpenseChartData(months);

    return <BarLineChart label={activeTab.chartLabel} rows={rows} xKey={CHART_X_KEY} series={series} />;
  }

  return (
    <BarLineChart
      label={activeTab.chartLabel}
      rows={buildTrendChartRows(months)}
      xKey={CHART_X_KEY}
      series={activeTab.series}
    />
  );
};
