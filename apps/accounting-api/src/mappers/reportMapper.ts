import type {
  AccountLedger,
  AccountType,
  BalanceSheet,
  IncomeStatement,
  ReportAccount,
  TrialBalance,
} from "@spiich/shared";
import { BASE_CURRENCY, ENTRY_NUMBER_PREFIX, getNormalSide } from "@spiich/shared";
import Big from "big.js";
import type { AccountSummary, AccountTotalsRow } from "../repositories/types.ts";
import { MONEY_SCALE } from "./constants.ts";
import type {
  AccountLedgerInput,
  BalanceSheetInput,
  ExactSection,
  IncomeStatementInput,
  TrialBalanceInput,
} from "./types.ts";

export const formatAmount = (amount: Big) => amount.toFixed(MONEY_SCALE);

export const buildReportAccount = ({ accountId, code, name, type }: AccountSummary): ReportAccount => ({
  accountId,
  code,
  name,
  type,
});

/** Assets and expenses: debits − credits; liabilities, equity and revenue: credits − debits. */
export const calculateNormalBalance = ({ type, debits, credits }: AccountTotalsRow) =>
  getNormalSide(type) === "debit" ? Big(debits).minus(credits) : Big(credits).minus(debits);

const sumBalances = (rows: AccountTotalsRow[]) =>
  rows.reduce((total, row) => total.plus(calculateNormalBalance(row)), Big(0));

// Accounts whose balance comes to zero (e.g. fully reversed) are left out of every report.
const buildSection = (rows: AccountTotalsRow[], type: AccountType): ExactSection => {
  const sectionRows = rows.filter((row) => row.type === type && !calculateNormalBalance(row).eq(0));
  const total = sumBalances(sectionRows);

  return {
    section: {
      lines: sectionRows.map((row) => ({
        ...buildReportAccount(row),
        amount: formatAmount(calculateNormalBalance(row)),
      })),
      total: formatAmount(total),
    },
    total,
  };
};

/** Each account's net balance in its debit or credit column; totals come from the exact amounts. */
export const buildTrialBalance = ({ asOf, rows }: TrialBalanceInput): TrialBalance => {
  const nets = rows.map((row) => ({ row, net: Big(row.debits).minus(row.credits) })).filter(({ net }) => !net.eq(0));
  const totalDebits = nets.reduce((total, { net }) => (net.gt(0) ? total.plus(net) : total), Big(0));
  const totalCredits = nets.reduce((total, { net }) => (net.lt(0) ? total.minus(net) : total), Big(0));

  return {
    asOf,
    currency: BASE_CURRENCY,
    rows: nets.map(({ row, net }) => ({
      ...buildReportAccount(row),
      debit: formatAmount(net.gt(0) ? net : Big(0)),
      credit: formatAmount(net.lt(0) ? net.abs() : Big(0)),
    })),
    totalDebits: formatAmount(totalDebits),
    totalCredits: formatAmount(totalCredits),
    difference: formatAmount(totalDebits.minus(totalCredits)),
  };
};

export const buildIncomeStatement = ({ from, to, rows }: IncomeStatementInput): IncomeStatement => {
  const revenue = buildSection(rows, "revenue");
  const expenses = buildSection(rows, "expense");

  return {
    from,
    to,
    currency: BASE_CURRENCY,
    revenue: revenue.section,
    expenses: expenses.section,
    netIncome: formatAmount(revenue.total.minus(expenses.total)),
  };
};

/** There are no closing entries, so all profit up to `asOf` shows as current earnings inside equity. */
export const buildBalanceSheet = ({ asOf, rows }: BalanceSheetInput): BalanceSheet => {
  const assets = buildSection(rows, "asset");
  const liabilities = buildSection(rows, "liability");
  const equity = buildSection(rows, "equity");
  const currentEarnings = buildSection(rows, "revenue").total.minus(buildSection(rows, "expense").total);
  const totalEquity = equity.total.plus(currentEarnings);
  const totalLiabilitiesAndEquity = liabilities.total.plus(totalEquity);

  return {
    asOf,
    currency: BASE_CURRENCY,
    assets: assets.section,
    liabilities: liabilities.section,
    equity: equity.section,
    currentEarnings: formatAmount(currentEarnings),
    totalEquity: formatAmount(totalEquity),
    totalLiabilitiesAndEquity: formatAmount(totalLiabilitiesAndEquity),
    difference: formatAmount(assets.total.minus(totalLiabilitiesAndEquity)),
  };
};

export const buildAccountLedger = ({
  account,
  from,
  to,
  page,
  pageSize,
  summary,
  lines,
}: AccountLedgerInput): AccountLedger => ({
  account: buildReportAccount(account),
  from,
  to,
  currency: BASE_CURRENCY,
  openingBalance: formatAmount(Big(summary.openingBalance)),
  closingBalance: formatAmount(Big(summary.closingBalance)),
  periodDebits: formatAmount(Big(summary.periodDebits)),
  periodCredits: formatAmount(Big(summary.periodCredits)),
  lines: lines.map((line) => ({
    entryId: line.entryId,
    entryNumber: `${ENTRY_NUMBER_PREFIX}${line.number}`,
    date: line.entryDate,
    description: line.description,
    side: line.side,
    amount: formatAmount(Big(line.amount)),
    balance: formatAmount(Big(line.balance)),
  })),
  total: summary.lineCount,
  page,
  pageSize,
});
