import type {
  AccountType,
  DashboardAccountBalance,
  DashboardAccountChange,
  DashboardAccounts,
  DashboardFigure,
  DashboardMonth,
  DashboardSummary,
  DashboardTrends,
} from "@spiich/shared";
import Big from "big.js";
import type { AccountTotalsRow } from "../repositories/types.ts";
import {
  CASH_ACCOUNT_CODE_PREFIX,
  PERCENT,
  PERCENT_SCALE,
  RECEIVABLE_ACCOUNT_CODE_PREFIX,
  TOP_EXPENSE_COUNT,
} from "./constants.ts";
import { buildReportAccount, calculateNormalBalance, formatAmount } from "./reportMapper.ts";
import type {
  AccountComparison,
  DashboardAccountsInput,
  DashboardSummaryInput,
  DashboardTrendsInput,
  TrendMonth,
} from "./types.ts";

const sumNormalBalances = (rows: AccountTotalsRow[]) =>
  rows.reduce((total, row) => total.plus(calculateNormalBalance(row)), Big(0));

const isCashAccount = (row: AccountTotalsRow) => row.type === "asset" && row.code.startsWith(CASH_ACCOUNT_CODE_PREFIX);

const isReceivable = (row: AccountTotalsRow) =>
  row.type === "asset" && row.code.startsWith(RECEIVABLE_ACCOUNT_CODE_PREFIX);

const sumOfType = (rows: AccountTotalsRow[], type: AccountType) =>
  sumNormalBalances(rows.filter((row) => row.type === type));

const buildIncome = (rows: AccountTotalsRow[]) => {
  const revenue = sumOfType(rows, "revenue");
  const expenses = sumOfType(rows, "expense");

  return { revenue, expenses, netIncome: revenue.minus(expenses) };
};

/** Null when the earlier figure is zero: a change from nothing has no percentage. */
const calculateChangePercent = (amount: Big, previous: Big) => {
  if (previous.eq(0)) return null;

  return amount.minus(previous).div(previous.abs()).times(PERCENT).toFixed(PERCENT_SCALE);
};

export const buildDashboardFigure = (amount: Big, previous: Big): DashboardFigure => ({
  amount: formatAmount(amount),
  previous: formatAmount(previous),
  change: formatAmount(amount.minus(previous)),
  changePercent: calculateChangePercent(amount, previous),
});

/** Each account of the given types in either period, with its amount in both (zero where it had none). */
const collectAccountComparisons = (
  currentRows: AccountTotalsRow[],
  compareRows: AccountTotalsRow[],
  types: AccountType[]
) => {
  const comparisons = new Map<string, AccountComparison>();

  currentRows
    .filter((row) => types.includes(row.type))
    .forEach((row) =>
      comparisons.set(row.accountId, { account: row, amount: calculateNormalBalance(row), previous: Big(0) })
    );

  compareRows
    .filter((row) => types.includes(row.type))
    .forEach((row) => {
      const current = comparisons.get(row.accountId);

      if (current) current.previous = calculateNormalBalance(row);
      else comparisons.set(row.accountId, { account: row, amount: Big(0), previous: calculateNormalBalance(row) });
    });

  return [...comparisons.values()];
};

const buildAccountChange = ({ account, amount, previous }: AccountComparison): DashboardAccountChange => ({
  ...buildReportAccount(account),
  ...buildDashboardFigure(amount, previous),
});

const findBiggestChange = (comparisons: AccountComparison[]) => {
  const moved = comparisons.filter(({ amount, previous }) => !amount.eq(previous));
  const byChange = moved.sort((first, second) =>
    second.amount.minus(second.previous).abs().cmp(first.amount.minus(first.previous).abs())
  );

  return byChange[0] ? buildAccountChange(byChange[0]) : null;
};

export const buildDashboardSummary = ({
  period,
  balancesNow,
  balancesAtLastMonthEnd,
  monthTotals,
  compareTotals,
  healthTotals,
  healthMonthCount,
  yearToDate,
  draftCount,
}: DashboardSummaryInput): DashboardSummary => {
  const month = buildIncome(monthTotals);
  const compare = buildIncome(compareTotals);
  const cash = sumNormalBalances(balancesNow.filter(isCashAccount));
  const health = buildIncome(healthTotals);
  const averageMonthlyNet = healthMonthCount > 0 ? health.netIncome.div(healthMonthCount) : Big(0);
  const yearToDateIncome = buildIncome(yearToDate.rows);

  return {
    period,
    keyFigures: {
      cash: buildDashboardFigure(cash, sumNormalBalances(balancesAtLastMonthEnd.filter(isCashAccount))),
      revenue: buildDashboardFigure(month.revenue, compare.revenue),
      expenses: buildDashboardFigure(month.expenses, compare.expenses),
      netIncome: buildDashboardFigure(month.netIncome, compare.netIncome),
    },
    health: {
      averageMonthlyNet: formatAmount(averageMonthlyNet),
      profitMarginPercent: health.revenue.eq(0)
        ? null
        : health.netIncome.div(health.revenue).times(PERCENT).toFixed(PERCENT_SCALE),
      runwayMonths: averageMonthlyNet.lt(0) ? cash.div(averageMonthlyNet.abs()).toFixed(PERCENT_SCALE) : null,
      owedToYou: formatAmount(sumNormalBalances(balancesNow.filter(isReceivable))),
      youOwe: formatAmount(sumOfType(balancesNow, "liability")),
      draftCount,
    },
    biggestChange: findBiggestChange(collectAccountComparisons(monthTotals, compareTotals, ["revenue", "expense"])),
    yearToDate: {
      from: yearToDate.from,
      to: yearToDate.to,
      revenue: formatAmount(yearToDateIncome.revenue),
      expenses: formatAmount(yearToDateIncome.expenses),
      netIncome: formatAmount(yearToDateIncome.netIncome),
    },
  };
};

/** One month's figures; cash in and out are the debits and credits of the cash accounts. */
const buildTrendMonth = ({ month, from, to }: TrendMonth, rows: AccountTotalsRow[], cashAtEnd: Big): DashboardMonth => {
  const income = buildIncome(rows);
  const cashRows = rows.filter(isCashAccount);

  return {
    month,
    from,
    to,
    revenue: formatAmount(income.revenue),
    expenses: formatAmount(income.expenses),
    netIncome: formatAmount(income.netIncome),
    cashIn: formatAmount(cashRows.reduce((total, row) => total.plus(row.debits), Big(0))),
    cashOut: formatAmount(cashRows.reduce((total, row) => total.plus(row.credits), Big(0))),
    cashAtEnd: formatAmount(cashAtEnd),
    expensesByAccount: rows
      .filter((row) => row.type === "expense")
      .map((row) => ({ ...buildReportAccount(row), amount: formatAmount(calculateNormalBalance(row)) })),
  };
};

export const buildDashboardTrends = ({
  months,
  monthlyTotals,
  openingTotals,
}: DashboardTrendsInput): DashboardTrends => {
  const rowsByMonth = months.map((trendMonth) => monthlyTotals.filter((row) => row.month === trendMonth.month));
  const openingCash = sumNormalBalances(openingTotals.filter(isCashAccount));
  // Cash at each month end: the balance before the window plus every month's net cash movement so far.
  const cashAtEnds = rowsByMonth.reduce<Big[]>((cashTotals, rows) => {
    const previousCash = cashTotals.at(-1) ?? openingCash;

    return [...cashTotals, previousCash.plus(sumNormalBalances(rows.filter(isCashAccount)))];
  }, []);

  return {
    months: months.map((trendMonth, index) => buildTrendMonth(trendMonth, rowsByMonth[index]!, cashAtEnds[index]!)),
  };
};

/** Accounts of a type with a balance today or a movement this month: the balance and the change since the 1st. */
const buildBalances = (input: DashboardAccountsInput, type: AccountType): DashboardAccountBalance[] =>
  collectAccountComparisons(input.balancesNow, input.balancesBeforeMonth, [type])
    .filter(({ amount, previous }) => !amount.eq(0) || !previous.eq(0))
    .map(({ account, amount, previous }) => ({
      ...buildReportAccount(account),
      balance: formatAmount(amount),
      change: formatAmount(amount.minus(previous)),
    }));

export const buildDashboardAccounts = (input: DashboardAccountsInput): DashboardAccounts => {
  const topExpenses = collectAccountComparisons(input.monthTotals, input.compareTotals, ["expense"])
    .filter(({ amount }) => amount.gt(0))
    .sort((first, second) => second.amount.cmp(first.amount))
    .slice(0, TOP_EXPENSE_COUNT)
    .map(buildAccountChange);

  return {
    asOf: input.asOf,
    assets: buildBalances(input, "asset"),
    liabilities: buildBalances(input, "liability"),
    equity: buildBalances(input, "equity"),
    profitSoFar: {
      balance: formatAmount(buildIncome(input.balancesNow).netIncome),
      change: formatAmount(buildIncome(input.monthTotals).netIncome),
    },
    topExpenses,
  };
};
