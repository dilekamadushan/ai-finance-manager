import type { ReactNode } from "react";
import type {
  AccountLedger,
  BalanceSheet,
  IncomeStatement,
  ReportAccount,
  ReportSection,
  TrialBalance,
} from "@spiich/shared";
import type { REPORT_SEARCH_KEYS, VIA_REPORTS } from "./constants.ts";

export type ReportSearchKey = (typeof REPORT_SEARCH_KEYS)[number];

export type ViaReport = keyof typeof VIA_REPORTS;

export type ReportSearch = { asOf?: string; from?: string; to?: string; page: number; via?: ViaReport };

/** Query params for a report link; empty ones and page 1 are left out. */
export type ReportQuery = Partial<Record<ReportSearchKey, string | number | undefined>>;

export type QuickRange = { label: string; from: string; to: string };

/** `subtitle` sits under the title, e.g. the account type on a ledger. */
export type ReportPageLayoutProps = {
  title: string;
  subtitle?: string;
  crumbs: { label: string; to?: string }[];
  filters?: ReactNode;
  toolbar?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
};

export type ReportPanelProps = { title: string; subtitle?: string; children: ReactNode };

/** `icon` sits before the title, e.g. the AI icon on "Ask about this report". */
export type AsideCardProps = { title: string; icon?: ReactNode; children: ReactNode };

export type BalanceSummaryCardProps = { title: string; statement: string; difference: string };

export type AskAboutReportProps = { questions: readonly string[] };

export type QuickRangesProps = { from?: string; to?: string; onSelect: (range: QuickRange) => void };

/** `usedValue` is the date the report was made for when the URL has none (the API's default), so the field matches. */
export type ReportDateInputProps = {
  label: string;
  value: string | undefined;
  usedValue: string | undefined;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
};

export type ReportPeriodValues = { from?: string; to?: string };

export type PeriodDateInputsProps = {
  from: string | undefined;
  to: string | undefined;
  usedPeriod: { from: string; to: string } | undefined;
  onChange: (period: ReportPeriodValues) => void;
};

export type PeriodChange = {
  key: "from" | "to";
  value: string;
  periodInUse: ReportPeriodValues;
};

export type ReportStatusProps = {
  label: string;
  isPending: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
  children: ReactNode;
};

export type ReportTileProps = { title: string; to: string; caption: string; children: ReactNode };

export type AccountLinkProps = { account: ReportAccount; ledgerQuery?: ReportQuery };

export type ReportSectionRowsProps = { title: string; section: ReportSection; ledgerQuery?: ReportQuery };

export type TotalRowProps = { label: string; amount: string; emphasis?: boolean };

export type BalanceCheckProps = { difference: string };

/** `ledgerQuery` keeps the report and its dates when an account opens its ledger; the chat leaves it out. */
export type TrialBalanceTableProps = { report: TrialBalance; ledgerQuery?: ReportQuery; showBalanceCheck?: boolean };

export type IncomeStatementTableProps = { report: IncomeStatement; ledgerQuery?: ReportQuery };

export type BalanceSheetTableProps = { report: BalanceSheet; ledgerQuery?: ReportQuery; showBalanceCheck?: boolean };

export type AccountLedgerTableProps = { report: AccountLedger };

export type LedgerSummaryCardsProps = { report: AccountLedger };

export type LedgerAccountSelectProps = { accountId: string | undefined; onChange: (accountId: string) => void };

export type AccountChooserProps = { onChoose: (accountId: string) => void };

export type TileFigureProps = { label: string; isPending: boolean; isError: boolean; children: ReactNode };

export type LedgerCrumbsInput = { search: ReportSearch; accountLabel: string };

/** A report's dates: one day (trial balance, balance sheet) or a period (income statement, ledger). */
export type ReportPeriodSource = { asOf: string } | { from: string; to: string };

/** `ownAmount` is null for an account in the base currency, which shows only `amount`. */
export type ReportAmountProps = { amount: string; ownAmount: string | null; currency: string };
