import { describe, expect, it } from "vitest";
import {
  buildDashboardAccounts,
  buildDashboardSummary,
  buildDashboardTrends,
} from "../../src/mappers/dashboardMapper.ts";
import type { DashboardSummaryInput } from "../../src/mappers/types.ts";
import type { AccountTotalsRow } from "../../src/repositories/types.ts";

const buildRow = ({ code, type, debits = "0", credits = "0" }: Partial<AccountTotalsRow>): AccountTotalsRow => ({
  accountId: `account-${code}`,
  code: code!,
  name: `Account ${code}`,
  type: type!,
  currency: "SEK",
  debits,
  credits,
  ownDebits: debits,
  ownCredits: credits,
});

const buildBankRow = (debits: string, credits = "0") => buildRow({ code: "1930", type: "asset", debits, credits });
const buildSalesRow = (credits: string) => buildRow({ code: "3001", type: "revenue", credits });
const buildRentRow = (debits: string) => buildRow({ code: "5010", type: "expense", debits });
const buildSoftwareRow = (debits: string) => buildRow({ code: "5420", type: "expense", debits });

// March 1–16 against February 1–16: rent 12,000 both months, sales down from 20,000 to 15,500, software new.
const SUMMARY_INPUT: DashboardSummaryInput = {
  period: { from: "2026-03-01", to: "2026-03-16", compareFrom: "2026-02-01", compareTo: "2026-02-16" },
  balancesNow: [
    buildBankRow("85000", "24000"),
    buildRow({ code: "1510", type: "asset", debits: "500" }),
    buildRow({ code: "2890", type: "liability", credits: "2000" }),
    buildSalesRow("35500"),
    buildRentRow("24000"),
    buildSoftwareRow("2000"),
  ],
  balancesAtLastMonthEnd: [buildBankRow("70000", "12000")],
  monthTotals: [buildSalesRow("15500"), buildRentRow("12000"), buildSoftwareRow("2000")],
  compareTotals: [buildSalesRow("20000"), buildRentRow("12000")],
  healthTotals: [buildSalesRow("20000"), buildRentRow("12000")],
  healthMonthCount: 6,
  yearToDate: {
    from: "2026-01-01",
    to: "2026-03-16",
    rows: [buildSalesRow("35500"), buildRentRow("24000"), buildSoftwareRow("2000")],
  },
  draftCount: 1,
};

describe("buildDashboardSummary", () => {
  it("compares this month so far with the same days last month, and cash with last month's close", () => {
    const { keyFigures } = buildDashboardSummary(SUMMARY_INPUT);

    expect(keyFigures.cash).toEqual({
      amount: "61000.0000",
      previous: "58000.0000",
      change: "3000.0000",
      changePercent: "5.2",
    });

    expect(keyFigures.revenue).toMatchObject({ amount: "15500.0000", change: "-4500.0000", changePercent: "-22.5" });
    expect(keyFigures.expenses).toMatchObject({ amount: "14000.0000", change: "2000.0000", changePercent: "16.7" });
    expect(keyFigures.netIncome).toMatchObject({ amount: "1500.0000", previous: "8000.0000", changePercent: "-81.3" });
  });

  it("has no change percent when there was nothing to compare with", () => {
    const { keyFigures } = buildDashboardSummary({ ...SUMMARY_INPUT, compareTotals: [] });

    expect(keyFigures.revenue).toMatchObject({ previous: "0.0000", change: "15500.0000", changePercent: null });
  });

  it("counts only 19xx as cash, 15xx as owed to you and every liability as owed by you", () => {
    const { health } = buildDashboardSummary(SUMMARY_INPUT);

    expect(health).toEqual({
      averageMonthlyNet: "1333.3333",
      profitMarginPercent: "40.0",
      runwayMonths: null,
      owedToYou: "500.0000",
      youOwe: "2000.0000",
      draftCount: 1,
    });
  });

  it("gives a runway only while the business loses money on average", () => {
    const { health } = buildDashboardSummary({ ...SUMMARY_INPUT, healthTotals: [buildRentRow("12000")] });

    expect(health.averageMonthlyNet).toBe("-2000.0000");
    expect(health.runwayMonths).toBe("30.5");
    expect(health.profitMarginPercent).toBeNull();
  });

  it("names the revenue or expense account that moved most, or none when nothing moved", () => {
    expect(buildDashboardSummary(SUMMARY_INPUT).biggestChange).toMatchObject({
      code: "3001",
      amount: "15500.0000",
      previous: "20000.0000",
      change: "-4500.0000",
    });

    const unchanged = buildDashboardSummary({
      ...SUMMARY_INPUT,
      monthTotals: [buildRentRow("12000")],
      compareTotals: [buildRentRow("12000")],
    });

    expect(unchanged.biggestChange).toBeNull();
  });

  it("adds up the year so far", () => {
    expect(buildDashboardSummary(SUMMARY_INPUT).yearToDate).toEqual({
      from: "2026-01-01",
      to: "2026-03-16",
      revenue: "35500.0000",
      expenses: "26000.0000",
      netIncome: "9500.0000",
    });
  });
});

describe("buildDashboardTrends", () => {
  it("gives each month its figures, cash moving in and out, and cash at its end from the opening balance", () => {
    const { months } = buildDashboardTrends({
      months: [
        { month: "2026-02", from: "2026-02-01", to: "2026-02-28" },
        { month: "2026-03", from: "2026-03-01", to: "2026-03-16" },
      ],
      monthlyTotals: [
        { ...buildBankRow("20000", "12000"), month: "2026-02" },
        { ...buildSalesRow("20000"), month: "2026-02" },
        { ...buildRentRow("12000"), month: "2026-02" },
        { ...buildBankRow("15000", "12000"), month: "2026-03" },
        { ...buildSalesRow("15500"), month: "2026-03" },
        { ...buildRentRow("12000"), month: "2026-03" },
        { ...buildSoftwareRow("2000"), month: "2026-03" },
      ],
      openingTotals: [buildBankRow("50000")],
    });

    expect(
      months.map(({ month, cashIn, cashOut, cashAtEnd, netIncome }) => [month, cashIn, cashOut, cashAtEnd, netIncome])
    ).toEqual([
      ["2026-02", "20000.0000", "12000.0000", "58000.0000", "8000.0000"],
      ["2026-03", "15000.0000", "12000.0000", "61000.0000", "1500.0000"],
    ]);

    expect(months[1]!.expensesByAccount.map(({ code, amount }) => [code, amount])).toEqual([
      ["5010", "12000.0000"],
      ["5420", "2000.0000"],
    ]);
  });

  it("keeps a month without entries, with cash unchanged", () => {
    const { months } = buildDashboardTrends({
      months: [{ month: "2026-01", from: "2026-01-01", to: "2026-01-31" }],
      monthlyTotals: [],
      openingTotals: [buildBankRow("50000")],
    });

    expect(months[0]).toMatchObject({
      revenue: "0.0000",
      expenses: "0.0000",
      cashAtEnd: "50000.0000",
      expensesByAccount: [],
    });
  });
});

describe("buildDashboardAccounts", () => {
  const EXPENSES_THIS_MONTH = ["5010", "5020", "5030", "5040", "5050", "5060"].map((code, index) =>
    buildRow({ code, type: "expense", debits: String((index + 1) * 100) })
  );

  it("groups balances by what you have, owe and put in, with the change since the 1st", () => {
    const accounts = buildDashboardAccounts({
      asOf: "2026-03-16",
      balancesNow: SUMMARY_INPUT.balancesNow,
      balancesBeforeMonth: [buildBankRow("70000", "12000"), buildRow({ code: "2081", type: "equity" })],
      monthTotals: SUMMARY_INPUT.monthTotals,
      compareTotals: SUMMARY_INPUT.compareTotals,
    });

    expect(accounts.assets.map(({ code, balance, change }) => [code, balance, change])).toEqual([
      ["1930", "61000.0000", "3000.0000"],
      ["1510", "500.0000", "500.0000"],
    ]);

    expect(accounts.liabilities.map(({ code, balance }) => [code, balance])).toEqual([["2890", "2000.0000"]]);
    expect(accounts.equity).toEqual([]);
    expect(accounts.profitSoFar).toEqual({ balance: "9500.0000", change: "1500.0000" });
  });

  it("lists the five biggest expenses this month, largest first", () => {
    const { topExpenses } = buildDashboardAccounts({
      asOf: "2026-03-16",
      balancesNow: [],
      balancesBeforeMonth: [],
      monthTotals: EXPENSES_THIS_MONTH,
      compareTotals: [buildRow({ code: "5060", type: "expense", debits: "600" })],
    });

    expect(topExpenses.map(({ code }) => code)).toEqual(["5060", "5050", "5040", "5030", "5020"]);
    expect(topExpenses[0]).toMatchObject({ change: "0.0000", changePercent: "0.0" });
    expect(topExpenses[1]).toMatchObject({ previous: "0.0000", changePercent: null });
  });
});
