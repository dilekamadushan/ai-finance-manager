import type { DashboardMonth } from "@spiich/shared";
import type { ChartSeries } from "@/components/charts/types.ts";
import { CHART_X_KEY, EXPENSE_STACK_ID } from "../constants.ts";
import type { ExpenseChartData } from "../types.ts";
import { buildTrendChartRows } from "./buildTrendChartRows.ts";
import { convertToChartValue } from "./convertToChartValue.ts";

/** One stacked bar per month, one segment per expense account that had costs in the window. */
export const buildExpenseChartData = (months: DashboardMonth[]): ExpenseChartData => {
  const seriesById = new Map<string, ChartSeries>();
  const labels = buildTrendChartRows(months).map((row) => row.label);

  months
    .flatMap((month) => month.expensesByAccount)
    .forEach((expense) => {
      if (seriesById.has(expense.accountId)) return;

      seriesById.set(expense.accountId, { key: expense.accountId, name: expense.name, stackId: EXPENSE_STACK_ID });
    });

  const rows = months.map((month, index) =>
    Object.fromEntries([
      [CHART_X_KEY, labels[index]!],
      ...month.expensesByAccount.map((expense) => [expense.accountId, convertToChartValue(expense.amount)]),
    ])
  );

  return { rows, series: [...seriesById.values()] };
};
