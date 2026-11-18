import type { DashboardAccounts, DashboardSummary, DashboardTrends } from "@spiich/shared";

const BANK = {
  accountId: "acc-1930",
  code: "1930",
  name: "Business account",
  type: "asset" as const,
  currency: "SEK" as const,
};
const SALARIES = {
  accountId: "acc-7010",
  code: "7010",
  name: "Salaries",
  type: "expense" as const,
  currency: "SEK" as const,
};
const SOFTWARE = {
  accountId: "acc-5420",
  code: "5420",
  name: "Software subscriptions",
  type: "expense" as const,
  currency: "SEK" as const,
};

/** November 1–16 against October 1–16, as the API sends it. */
export const buildDashboardSummary = (overrides: Partial<DashboardSummary> = {}): DashboardSummary => ({
  period: { from: "2026-11-01", to: "2026-11-16", compareFrom: "2026-10-01", compareTo: "2026-10-16" },
  keyFigures: {
    cash: { amount: "340043.0000", previous: "375998.0000", change: "-35955.0000", changePercent: "-9.6" },
    revenue: { amount: "17035.0000", previous: "71879.0000", change: "-54844.0000", changePercent: "-76.3" },
    expenses: { amount: "85852.0000", previous: "29961.0000", change: "55891.0000", changePercent: "186.5" },
    netIncome: { amount: "-68817.0000", previous: "41918.0000", change: "-110735.0000", changePercent: "-264.2" },
  },
  health: {
    averageMonthlyNet: "20691.3333",
    profitMarginPercent: "24.8",
    runwayMonths: null,
    owedToYou: "500.0000",
    youOwe: "35212.0000",
    draftCount: 2,
  },
  biggestChange: {
    accountId: "acc-3041",
    code: "3041",
    name: "Consulting services",
    type: "revenue",
    currency: "SEK",
    amount: "500.0000",
    previous: "45000.0000",
    change: "-44500.0000",
    changePercent: "-98.9",
  },
  yearToDate: {
    from: "2026-01-01",
    to: "2026-11-16",
    revenue: "518236.0000",
    expenses: "462905.0000",
    netIncome: "55331.0000",
  },
  ...overrides,
});

export const buildDashboardTrends = (): DashboardTrends => ({
  months: [
    {
      month: "2026-10",
      from: "2026-10-01",
      to: "2026-10-31",
      revenue: "88330.0000",
      expenses: "32550.0000",
      netIncome: "55780.0000",
      cashIn: "188330.0000",
      cashOut: "30700.0000",
      cashAtEnd: "375998.0000",
      expensesByAccount: [{ ...SOFTWARE, amount: "1850.0000" }],
    },
    {
      month: "2026-11",
      from: "2026-11-01",
      to: "2026-11-16",
      revenue: "17035.0000",
      expenses: "85852.0000",
      netIncome: "-68817.0000",
      cashIn: "16535.0000",
      cashOut: "52490.0000",
      cashAtEnd: "340043.0000",
      expensesByAccount: [
        { ...SALARIES, amount: "38000.0000" },
        { ...SOFTWARE, amount: "18500.0000" },
      ],
    },
  ],
});

export const buildDashboardAccounts = (): DashboardAccounts => ({
  asOf: "2026-11-16",
  assets: [{ ...BANK, balance: "340043.0000", change: "-35955.0000" }],
  liabilities: [
    {
      accountId: "acc-2890",
      code: "2890",
      name: "Company card",
      type: "liability",
      currency: "SEK",
      balance: "20212.0000",
      change: "18362.0000",
    },
  ],
  equity: [
    {
      accountId: "acc-2081",
      code: "2081",
      name: "Share capital",
      type: "equity",
      currency: "SEK",
      balance: "250000.0000",
      change: "0.0000",
    },
  ],
  profitSoFar: { balance: "55331.0000", change: "-68817.0000" },
  topExpenses: [
    { ...SALARIES, amount: "38000.0000", previous: "0.0000", change: "38000.0000", changePercent: null },
    { ...SOFTWARE, amount: "18500.0000", previous: "1850.0000", change: "16650.0000", changePercent: "900.0" },
  ],
});
