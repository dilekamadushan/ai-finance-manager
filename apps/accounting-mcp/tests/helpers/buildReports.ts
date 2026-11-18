import type { AccountLedger, BalanceSheet, IncomeStatement, TrialBalance } from "@spiich/shared";

const RENT = {
  accountId: "acc-5010",
  code: "5010",
  name: "Office rent",
  type: "expense" as const,
  currency: "SEK" as const,
};
const BANK = {
  accountId: "acc-1930",
  code: "1930",
  name: "Business account",
  type: "asset" as const,
  currency: "SEK" as const,
};

export const buildTrialBalance = (): TrialBalance => ({
  asOf: "2026-11-15",
  currency: "SEK",
  rows: [
    { ...BANK, debit: "0.0000", credit: "12000.0000", ownBalance: null },
    { ...RENT, debit: "12000.0000", credit: "0.0000", ownBalance: null },
  ],
  totalDebits: "12000.0000",
  totalCredits: "12000.0000",
  difference: "0.0000",
});

export const buildIncomeStatement = (): IncomeStatement => ({
  from: "2026-01-01",
  to: "2026-11-15",
  currency: "SEK",
  revenue: { lines: [], total: "0.0000" },
  expenses: { lines: [{ ...RENT, amount: "12000.0000", ownBalance: null }], total: "12000.0000" },
  netIncome: "-12000.0000",
});

export const buildBalanceSheet = (): BalanceSheet => ({
  asOf: "2026-11-15",
  currency: "SEK",
  assets: { lines: [{ ...BANK, amount: "-12000.0000", ownBalance: null }], total: "-12000.0000" },
  liabilities: { lines: [], total: "0.0000" },
  equity: { lines: [], total: "0.0000" },
  currentEarnings: "-12000.0000",
  totalEquity: "-12000.0000",
  totalLiabilitiesAndEquity: "-12000.0000",
  difference: "0.0000",
});

export const buildAccountLedger = (): AccountLedger => ({
  account: BANK,
  from: "2026-11-01",
  to: "2026-11-15",
  currency: "SEK",
  openingBalance: "0.0000",
  closingBalance: "-12000.0000",
  ownOpeningBalance: null,
  ownClosingBalance: null,
  periodDebits: "0.0000",
  periodCredits: "12000.0000",
  lines: [
    {
      entryId: "entry-1",
      entryNumber: "JE-1006",
      date: "2026-11-03",
      description: "Office rent",
      side: "credit",
      amount: "12000.0000",
      balance: "-12000.0000",
      ownAmount: null,
      ownBalance: null,
    },
  ],
  total: 1,
  page: 1,
  pageSize: 25,
});
