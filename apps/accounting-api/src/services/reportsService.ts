import { getNormalSide } from "@spiich/shared";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import {
  buildAccountLedger,
  buildBalanceSheet,
  buildIncomeStatement,
  buildTrialBalance,
} from "../mappers/reportMapper.ts";
import { selectAccountTotals, selectLedgerLines, selectLedgerSummary } from "../repositories/reportsRepository.ts";
import { ISO_DATE_LENGTH } from "../mappers/constants.ts";
import { findAccountSummary } from "../repositories/accountsRepository.ts";
import { assertAccountFound } from "../validators/accountValidator.ts";
import { assertValidPeriod } from "../validators/reportValidator.ts";
import { MONTH_START_DAY, YEAR_MONTH_LENGTH } from "./constants.ts";
import type { AccountLedgerOptions, ReportAsOfOptions, ReportPeriodOptions } from "./types.ts";

const getTodayIsoDate = () => new Date().toISOString().slice(0, ISO_DATE_LENGTH);

const getMonthStart = (isoDate: string) => `${isoDate.slice(0, YEAR_MONTH_LENGTH)}${MONTH_START_DAY}`;

export const getTrialBalance = async ({ database, logger, userId, query }: ReportAsOfOptions) => {
  const asOfDate = query.asOf ?? getTodayIsoDate();

  const accountTotals = await runDatabaseQuery({ database, logger, operation: "getTrialBalance" }, (databaseExecutor) =>
    selectAccountTotals(databaseExecutor, { userId, from: null, to: asOfDate })
  );

  return buildTrialBalance({ asOf: asOfDate, rows: accountTotals });
};

export const getIncomeStatement = async ({ database, logger, userId, query }: ReportPeriodOptions) => {
  const toDate = query.to ?? getTodayIsoDate();
  const fromDate = query.from ?? getMonthStart(toDate);

  assertValidPeriod({ from: fromDate, to: toDate });

  const accountTotals = await runDatabaseQuery(
    { database, logger, operation: "getIncomeStatement" },
    (databaseExecutor) => selectAccountTotals(databaseExecutor, { userId, from: fromDate, to: toDate })
  );

  return buildIncomeStatement({ from: fromDate, to: toDate, rows: accountTotals });
};

export const getBalanceSheet = async ({ database, logger, userId, query }: ReportAsOfOptions) => {
  const asOfDate = query.asOf ?? getTodayIsoDate();

  const accountTotals = await runDatabaseQuery({ database, logger, operation: "getBalanceSheet" }, (databaseExecutor) =>
    selectAccountTotals(databaseExecutor, { userId, from: null, to: asOfDate })
  );

  return buildBalanceSheet({ asOf: asOfDate, rows: accountTotals });
};

export const getAccountLedger = async ({ database, logger, userId, accountId, query }: AccountLedgerOptions) => {
  const toDate = query.to ?? getTodayIsoDate();
  const fromDate = query.from ?? getMonthStart(toDate);

  assertValidPeriod({ from: fromDate, to: toDate });

  const accountSummary = await runDatabaseQuery(
    { database, logger, operation: "getAccountLedger" },
    (databaseExecutor) => findAccountSummary(databaseExecutor, { userId, accountId })
  );
  const account = assertAccountFound(accountSummary);

  const timeRange = { userId, accountId, normalSide: getNormalSide(account.type), from: fromDate, to: toDate };
  const pageRange = { limit: query.pageSize, offset: (query.page - 1) * query.pageSize };

  const [ledgerSummary, ledgerLines] = await runDatabaseQuery(
    { database, logger, operation: "getAccountLedger" },
    (databaseExecutor) =>
      // Independent reads
      Promise.all([
        selectLedgerSummary(databaseExecutor, timeRange),
        selectLedgerLines(databaseExecutor, { ...timeRange, ...pageRange }),
      ])
  );

  return buildAccountLedger({
    account,
    from: fromDate,
    to: toDate,
    page: query.page,
    pageSize: query.pageSize,
    summary: ledgerSummary,
    lines: ledgerLines,
  });
};
