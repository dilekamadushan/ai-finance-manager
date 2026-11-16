import type { DashboardPeriod } from "@spiich/shared";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { buildDashboardAccounts, buildDashboardSummary, buildDashboardTrends } from "../mappers/dashboardMapper.ts";
import { countDraftEntries } from "../repositories/entriesRepository.ts";
import { selectAccountTotals, selectMonthlyAccountTotals } from "../repositories/reportsRepository.ts";
import { HEALTH_MONTH_COUNT, YEAR_MONTH_LENGTH } from "./constants.ts";
import {
  addDays,
  addMonths,
  getMonthEnd,
  getMonthStart,
  getSameDayInMonth,
  getTodayIsoDate,
  getYearStart,
} from "./reportDates.ts";
import type { DashboardTrendsOptions, ReportAsOfOptions } from "./types.ts";

/** This month so far, compared with the same days of last month. */
const getDashboardPeriod = (asOfDate: string): DashboardPeriod => {
  const monthStart = getMonthStart(asOfDate);
  const compareFrom = addMonths(monthStart, -1);

  return { from: monthStart, to: asOfDate, compareFrom, compareTo: getSameDayInMonth(compareFrom, asOfDate) };
};

/** The months of the trends window, oldest first; the current month ends today. */
const listTrendMonths = (asOfDate: string, monthCount: number) => {
  const windowStart = addMonths(getMonthStart(asOfDate), 1 - monthCount);

  return Array.from({ length: monthCount }, (_, index) => {
    const monthStart = addMonths(windowStart, index);
    const monthEnd = getMonthEnd(monthStart);

    return {
      month: monthStart.slice(0, YEAR_MONTH_LENGTH),
      from: monthStart,
      to: monthEnd < asOfDate ? monthEnd : asOfDate,
    };
  });
};

export const getDashboardSummary = async ({ dbClient, logger, userId, query }: ReportAsOfOptions) => {
  const asOfDate = query.asOf ?? getTodayIsoDate();
  const period = getDashboardPeriod(asOfDate);
  const lastMonthEnd = addDays(period.from, -1);
  const healthFrom = addMonths(period.from, -HEALTH_MONTH_COUNT);
  const yearStart = getYearStart(asOfDate);

  const [balancesNow, balancesAtLastMonthEnd, monthTotals, compareTotals, healthTotals, yearToDateTotals, draftCount] =
    await runDatabaseQuery({ dbClient, logger, operation: "getDashboardSummary" }, (databaseExecutor) =>
      Promise.all([
        selectAccountTotals(databaseExecutor, { userId, from: null, to: asOfDate }),
        selectAccountTotals(databaseExecutor, { userId, from: null, to: lastMonthEnd }),
        selectAccountTotals(databaseExecutor, { userId, from: period.from, to: period.to }),
        selectAccountTotals(databaseExecutor, { userId, from: period.compareFrom, to: period.compareTo }),
        selectAccountTotals(databaseExecutor, { userId, from: healthFrom, to: lastMonthEnd }),
        selectAccountTotals(databaseExecutor, { userId, from: yearStart, to: asOfDate }),
        countDraftEntries(databaseExecutor, userId),
      ])
    );

  return buildDashboardSummary({
    period,
    balancesNow,
    balancesAtLastMonthEnd,
    monthTotals,
    compareTotals,
    healthTotals,
    healthMonthCount: HEALTH_MONTH_COUNT,
    yearToDate: { from: yearStart, to: asOfDate, rows: yearToDateTotals },
    draftCount,
  });
};

export const getDashboardTrends = async ({ dbClient, logger, userId, query }: DashboardTrendsOptions) => {
  const asOfDate = query.asOf ?? getTodayIsoDate();
  const months = listTrendMonths(asOfDate, query.months);
  const windowStart = months[0]!.from;

  const [monthlyTotals, openingTotals] = await runDatabaseQuery(
    { dbClient, logger, operation: "getDashboardTrends" },
    (databaseExecutor) =>
      Promise.all([
        selectMonthlyAccountTotals(databaseExecutor, { userId, from: windowStart, to: asOfDate }),
        selectAccountTotals(databaseExecutor, { userId, from: null, to: addDays(windowStart, -1) }),
      ])
  );

  return buildDashboardTrends({ months, monthlyTotals, openingTotals });
};

export const getDashboardAccounts = async ({ dbClient, logger, userId, query }: ReportAsOfOptions) => {
  const asOfDate = query.asOf ?? getTodayIsoDate();
  const period = getDashboardPeriod(asOfDate);

  const [balancesNow, balancesBeforeMonth, monthTotals, compareTotals] = await runDatabaseQuery(
    { dbClient, logger, operation: "getDashboardAccounts" },
    (databaseExecutor) =>
      Promise.all([
        selectAccountTotals(databaseExecutor, { userId, from: null, to: asOfDate }),
        selectAccountTotals(databaseExecutor, { userId, from: null, to: addDays(period.from, -1) }),
        selectAccountTotals(databaseExecutor, { userId, from: period.from, to: period.to }),
        selectAccountTotals(databaseExecutor, { userId, from: period.compareFrom, to: period.compareTo }),
      ])
  );

  return buildDashboardAccounts({ asOf: asOfDate, balancesNow, balancesBeforeMonth, monthTotals, compareTotals });
};
