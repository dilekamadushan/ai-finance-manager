import { vi } from "vitest";
import type { AccountingApiClient } from "../../src/clients/types.ts";
import { buildEntry } from "./buildEntry.ts";

/** Answers like accounting-api with fixed data; override one method to test a failure. */
export const createFakeApiClient = (overrides: Partial<AccountingApiClient> = {}): AccountingApiClient => ({
  listAccounts: vi.fn(async () => []),
  searchEntries: vi.fn(async () => ({ items: [buildEntry()], total: 1, page: 1, pageSize: 25 })),
  getEntry: vi.fn(async () => buildEntry()),
  createDraftEntry: vi.fn(async () => buildEntry()),
  checkHealth: vi.fn(async () => true),
  ...overrides,
});
