import type { createEntryRequestSchema } from "@spiich/shared";
import type { z } from "zod";
import type { DashboardPeriod, JournalLine, ReportSection } from "@spiich/shared";
import type Big from "big.js";
import type {
  AccountSummary,
  AccountTotalsRow,
  CurrencyRef,
  MonthlyAccountTotalsRow,
  EntryHeader,
  LedgerLineRow,
  LedgerSummaryRow,
  StoredRate,
} from "../repositories/types.ts";

export type LineInput = Pick<JournalLine, "accountId" | "side" | "amount"> & { memo?: string | null };

export type TrialBalanceInput = { asOf: string; rows: AccountTotalsRow[] };

export type IncomeStatementInput = { from: string; to: string; rows: AccountTotalsRow[] };

export type BalanceSheetInput = { asOf: string; rows: AccountTotalsRow[] };

export type AccountLedgerInput = {
  account: AccountSummary;
  from: string;
  to: string;
  page: number;
  pageSize: number;
  summary: LedgerSummaryRow;
  lines: LedgerLineRow[];
};

/** A report section with its total kept exact, so totals built from it are rounded only once. */
export type ExactSection = { section: ReportSection; total: Big };

export type ReversalEntryInput = { userId: string; original: EntryHeader; currencyId: string; entryDate: string };

/** Account totals over a period, with the period's first and last day. */
export type PeriodTotals = { from: string; to: string; rows: AccountTotalsRow[] };

export type DashboardSummaryInput = {
  period: DashboardPeriod;
  balancesNow: AccountTotalsRow[];
  balancesAtLastMonthEnd: AccountTotalsRow[];
  monthTotals: AccountTotalsRow[];
  compareTotals: AccountTotalsRow[];
  healthTotals: AccountTotalsRow[];
  healthMonthCount: number;
  yearToDate: PeriodTotals;
  draftCount: number;
};

/** One month of the trends window: "2026-11" and its first and last day (today for the current month). */
export type TrendMonth = { month: string; from: string; to: string };

export type DashboardTrendsInput = {
  months: TrendMonth[];
  monthlyTotals: MonthlyAccountTotalsRow[];
  openingTotals: AccountTotalsRow[];
};

export type DashboardAccountsInput = {
  asOf: string;
  balancesNow: AccountTotalsRow[];
  balancesBeforeMonth: AccountTotalsRow[];
  monthTotals: AccountTotalsRow[];
  compareTotals: AccountTotalsRow[];
};

/** An account with its amount now and in the period compared with. */
export type AccountComparison = { account: AccountTotalsRow; amount: Big; previous: Big };

/** A scheduled run's draft, shaped like a request to create an entry. */
export type RunEntryRequest = z.output<typeof createEntryRequestSchema>;

/** A rate found for the user's base currency ("1" from the date asked when the currency is the base itself). */
export type ExchangeRateSource = { currency: CurrencyRef; base: CurrencyRef; storedRate: StoredRate };
