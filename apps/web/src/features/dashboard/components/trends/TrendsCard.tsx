import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { dashboardQueries } from "@/api/dashboard/index.ts";
import { CHART_SKELETON_ROWS, MONTH_TO_DATE_MARK, TREND_MONTHS, TREND_TABS } from "../../constants.ts";
import type { TrendTabId } from "../../types.ts";
import { CardStatus } from "../common/CardStatus.tsx";
import { DashboardCard } from "../common/DashboardCard.tsx";
import { TrendChartSwitch } from "./TrendChartSwitch.tsx";
import { TrendTabs } from "./TrendTabs.tsx";

export const TrendsCard = () => {
  const [activeTab, setActiveTab] = useState<TrendTabId>("revenue");
  const { data: trends, isPending, isError } = useQuery(dashboardQueries.trends(TREND_MONTHS));

  const activeTrendTab = TREND_TABS.find((tab) => tab.id === activeTab) ?? TREND_TABS[0]!;

  return (
    <DashboardCard
      title={`Trends · last ${TREND_MONTHS} months`}
      aside={<TrendTabs activeTab={activeTab} onSelect={setActiveTab} />}
    >
      <CardStatus label="the trends" isPending={isPending} isError={isError} skeletonRows={CHART_SKELETON_ROWS}>
        {trends ? <TrendChartSwitch activeTab={activeTrendTab} months={trends.months} /> : null}
      </CardStatus>
      <p className="text-xs text-text-muted">{MONTH_TO_DATE_MARK}This month so far.</p>
    </DashboardCard>
  );
};
