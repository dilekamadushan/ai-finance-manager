import type { JournalLine, ReportSection } from "@spiich/shared";
import type Big from "big.js";
import type {
  AccountSummary,
  AccountTotalsRow,
  EntryHeader,
  LedgerLineRow,
  LedgerSummaryRow,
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
