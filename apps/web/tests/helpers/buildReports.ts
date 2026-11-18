import type { AccountLedger, BalanceSheet, IncomeStatement, TrialBalance } from "@spiich/shared";

const CHECKING = {
  accountId: "acc-1010",
  code: "1010",
  name: "Checking",
  type: "asset" as const,
  currency: "SEK" as const,
};
const RENT = { accountId: "acc-6000", code: "6000", name: "Rent", type: "expense" as const, currency: "SEK" as const };
const SALES = {
  accountId: "acc-3001",
  code: "3001",
  name: "Sales",
  type: "revenue" as const,
  currency: "SEK" as const,
};

export const buildTrialBalance = (overrides: Partial<TrialBalance> = {}): TrialBalance => ({
  asOf: "2026-11-15",
  currency: "SEK",
  rows: [
    { ...CHECKING, debit: "8000.0000", credit: "0.0000", ownBalance: null },
    { ...SALES, debit: "0.0000", credit: "20000.0000", ownBalance: null },
    { ...RENT, debit: "12000.0000", credit: "0.0000", ownBalance: null },
  ],
  totalDebits: "20000.0000",
  totalCredits: "20000.0000",
  difference: "0.0000",
  ...overrides,
});

export const buildIncomeStatement = (): IncomeStatement => ({
  from: "2026-01-01",
  to: "2026-11-15",
  currency: "SEK",
  revenue: { lines: [{ ...SALES, amount: "20000.0000", ownBalance: null }], total: "20000.0000" },
  expenses: { lines: [{ ...RENT, amount: "12000.0000", ownBalance: null }], total: "12000.0000" },
  netIncome: "8000.0000",
});

export const buildBalanceSheet = (): BalanceSheet => ({
  asOf: "2026-11-15",
  currency: "SEK",
  assets: { lines: [{ ...CHECKING, amount: "8000.0000", ownBalance: null }], total: "8000.0000" },
  liabilities: { lines: [], total: "0.0000" },
  equity: { lines: [], total: "0.0000" },
  currentEarnings: "8000.0000",
  totalEquity: "8000.0000",
  totalLiabilitiesAndEquity: "8000.0000",
  difference: "0.0000",
});

export const buildAccountLedger = (overrides: Partial<AccountLedger> = {}): AccountLedger => ({
  account: CHECKING,
  from: "2026-11-01",
  to: "2026-11-15",
  currency: "SEK",
  openingBalance: "0.0000",
  closingBalance: "8000.0000",
  ownOpeningBalance: null,
  ownClosingBalance: null,
  periodDebits: "20000.0000",
  periodCredits: "12000.0000",
  lines: [
    {
      entryId: "entry-sales",
      entryNumber: "JE-1002",
      date: "2026-10-16",
      description: "Web shop sales",
      side: "debit",
      amount: "20000.0000",
      balance: "20000.0000",
      ownAmount: null,
      ownBalance: null,
    },
    {
      entryId: "entry-rent",
      entryNumber: "JE-1006",
      date: "2026-11-03",
      description: "Office rent, November",
      side: "credit",
      amount: "12000.0000",
      balance: "8000.0000",
      ownAmount: null,
      ownBalance: null,
    },
  ],
  total: 2,
  page: 1,
  pageSize: 25,
  ...overrides,
});
