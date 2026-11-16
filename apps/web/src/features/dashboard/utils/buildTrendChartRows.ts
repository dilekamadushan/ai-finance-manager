import type { DashboardMonth } from "@spiich/shared";
import { MONTH_TO_DATE_MARK } from "../constants.ts";
import type { TrendChartRow } from "../types.ts";
import { convertToChartValue } from "./convertToChartValue.ts";
import { formatMonthLabel } from "./formatMonthLabel.ts";

/** The last month is this month so far, so its label carries the month-to-date mark. */
export const buildTrendChartRows = (months: DashboardMonth[]): TrendChartRow[] =>
  months.map((month, index) => ({
    label: `${formatMonthLabel(month.month)}${index === months.length - 1 ? MONTH_TO_DATE_MARK : ""}`,
    revenue: convertToChartValue(month.revenue),
    expenses: convertToChartValue(month.expenses),
    netIncome: convertToChartValue(month.netIncome),
    cashIn: convertToChartValue(month.cashIn),
    cashOut: convertToChartValue(month.cashOut),
    cashAtEnd: convertToChartValue(month.cashAtEnd),
  }));
