import { vi } from "vitest";
import type { AccountingApiClient } from "@spiich/accounting-client";
import { buildEntry } from "./buildEntry.ts";
import { buildAccountLedger, buildBalanceSheet, buildIncomeStatement, buildTrialBalance } from "./buildReports.ts";

/** Answers like accounting-api with fixed data; override one method to test a failure. */
export const createFakeApiClient = (overrides: Partial<AccountingApiClient> = {}): AccountingApiClient => ({
  listAccounts: vi.fn(async () => []),
  searchEntries: vi.fn(async () => ({ items: [buildEntry()], total: 1, page: 1, pageSize: 25 })),
  getEntry: vi.fn(async () => buildEntry()),
  createDraftEntry: vi.fn(async () => buildEntry()),
  getTrialBalance: vi.fn(async () => buildTrialBalance()),
  getIncomeStatement: vi.fn(async () => buildIncomeStatement()),
  getBalanceSheet: vi.fn(async () => buildBalanceSheet()),
  getAccountLedger: vi.fn(async () => buildAccountLedger()),
  listRecurringTransactions: vi.fn(async () => []),
  listUsers: vi.fn(async () => ({ items: [] })),
  checkHealth: vi.fn(async () => true),
  ...overrides,
});
