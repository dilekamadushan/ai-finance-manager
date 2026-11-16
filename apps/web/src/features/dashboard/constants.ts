import { DEFAULT_TREND_MONTHS } from "@spiich/shared";
import { CHART_COLORS } from "@/components/charts/constants.ts";
import type { ChartSeries } from "@/components/charts/types.ts";
import type { ChangeTone, KeyFigureConfig, TrendTab } from "./types.ts";

export const TREND_MONTHS = DEFAULT_TREND_MONTHS;

export const RECENT_ENTRY_COUNT = 5;

export const REVENUE_EXPENSE_SERIES: readonly ChartSeries[] = [
  { key: "revenue", name: "Revenue", color: CHART_COLORS.main },
  { key: "expenses", name: "Expenses", color: CHART_COLORS.muted },
  { key: "netIncome", name: "Net income", color: CHART_COLORS.line, kind: "line" },
];

export const CASH_FLOW_SERIES: readonly ChartSeries[] = [
  { key: "cashIn", name: "Money in", color: CHART_COLORS.main },
  { key: "cashOut", name: "Money out", color: CHART_COLORS.muted },
];

export const CASH_AT_END_SERIES: ChartSeries = { key: "cashAtEnd", name: "Cash", color: CHART_COLORS.main };

/** The expense tab's series are the accounts in the data, so it has none here. */
export const TREND_TABS: readonly TrendTab[] = [
  {
    id: "revenue",
    label: "Revenue vs expenses",
    chartLabel: "Revenue and expenses each month, with net income as a line",
    series: REVENUE_EXPENSE_SERIES,
  },
  {
    id: "cash",
    label: "Cash in vs out",
    chartLabel: "Money into and out of the bank each month",
    series: CASH_FLOW_SERIES,
  },
  { id: "expenses", label: "Expenses over time", chartLabel: "Expenses by account each month" },
];

/** Every expense account is one segment of the month's bar. */
export const EXPENSE_STACK_ID = "expenses";

export const CHART_X_KEY = "label";

export const CASH_CHART_HEIGHT = 170;

/** Cash is compared with last month's close; the rest with the same days of last month. */
export const KEY_FIGURES: readonly KeyFigureConfig[] = [
  { key: "cash", label: "Cash", trendKey: "cashAtEnd", higherIsBetter: true, comparesWithMonthEnd: true },
  { key: "revenue", label: "Revenue", trendKey: "revenue", higherIsBetter: true },
  { key: "expenses", label: "Expenses", trendKey: "expenses", higherIsBetter: false },
  { key: "netIncome", label: "Net income", trendKey: "netIncome", higherIsBetter: true },
];

/** The trends end with this month so far, marked with this sign and a footnote. */
export const MONTH_TO_DATE_MARK = "*";

export const MONTH_LABEL_FORMAT = "MMM";

export const CARD_SKELETON_ROWS: readonly (readonly string[])[] = [["h-6 w-40"], ["h-4 flex-1"], ["h-4 flex-1"]];

export const CHART_SKELETON_ROWS: readonly (readonly string[])[] = [["h-56 flex-1"]];

export const FIGURE_SKELETON_ROWS: readonly (readonly string[])[] = [["h-8 w-32"], ["h-4 w-24"]];

export const TRANSACTIONS_PATH = "/transactions";

export const DRAFTS_PATH = "/transactions?status=draft";

export const BIGGEST_CHANGE_QUESTION = "Why did {account} change so much this month compared with last month?";

export const CHANGE_TONE_CLASSES: Record<ChangeTone, string> = {
  good: "text-success",
  bad: "text-accent-text",
  neutral: "text-text-muted",
};

/** Share of the largest expense, for the bar under each top expense. */
export const FULL_BAR_PERCENT = 100;
