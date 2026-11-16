import type { ChartRow, ChartSeries } from "@/components/charts/types.ts";
import type { ReactNode } from "react";
import type { DashboardAccountBalance, DashboardFigure, DashboardKeyFigures, DashboardMonth } from "@spiich/shared";

export type TrendTabId = "revenue" | "cash" | "expenses";

/** `label` is the tab, `chartLabel` describes its chart for screen readers. */
export type TrendTab = { id: TrendTabId; label: string; chartLabel: string; series?: readonly ChartSeries[] };

/** The month figure a key figure's sparkline draws. */
export type TrendKey = "cashAtEnd" | "revenue" | "expenses" | "netIncome";

/** Cash compares with last month's closing balance; the others with the same days of last month. */
export type KeyFigureConfig = {
  key: keyof DashboardKeyFigures;
  label: string;
  trendKey: TrendKey;
  higherIsBetter: boolean;
  comparesWithMonthEnd?: boolean;
};

export type ChangeTone = "good" | "bad" | "neutral";

export type ChangeDescription = { text: string; tone: ChangeTone };

export type DescribeChangeOptions = { figure: DashboardFigure; higherIsBetter: boolean };

/** One month as numbers for the charts; amounts stay strings everywhere else. */
export type TrendChartRow = {
  label: string;
  revenue: number;
  expenses: number;
  netIncome: number;
  cashIn: number;
  cashOut: number;
  cashAtEnd: number;
};

export type ExpenseChartData = { rows: ChartRow[]; series: ChartSeries[] };

export type DashboardCardProps = { title: string; aside?: ReactNode; className?: string; children: ReactNode };

export type CardStatusProps = {
  label: string;
  isPending: boolean;
  isError: boolean;
  skeletonRows?: readonly (readonly string[])[];
  children: ReactNode;
};

export type KeyFigureCardProps = {
  config: KeyFigureConfig;
  figure: DashboardFigure | undefined;
  comparedWith: string;
  months: DashboardMonth[] | undefined;
  isPending: boolean;
  isError: boolean;
};

export type AccountGroupProps = { title: string; accounts: DashboardAccountBalance[]; extra?: ReactNode };

export type BalanceRowProps = { label: string; balance: string; change: string; to?: string };

export type HealthTileProps = { label: string; value: ReactNode; note: string };

export type TrendTabsProps = { activeTab: TrendTabId; onSelect: (tab: TrendTabId) => void };

export type TrendChartSwitchProps = { activeTab: TrendTab; months: DashboardMonth[] };

export type RunwayDescription = { value: string; note: string };
