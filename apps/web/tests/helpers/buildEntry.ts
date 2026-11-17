import type { JournalEntry } from "@spiich/shared";

/** An API entry with sensible defaults; override only what a test cares about. */
export const buildEntry = (overrides: Partial<JournalEntry> = {}): JournalEntry => ({
  id: "entry-1",
  number: "JE-1001",
  date: "2026-11-01",
  description: "Office rent, November",
  status: "posted",
  currency: "SEK",
  exchangeRate: "1.00000000",
  total: "12000.0000",
  lines: [
    { accountId: "acc-6000", side: "debit", amount: "12000.0000", memo: null },
    { accountId: "acc-1010", side: "credit", amount: "12000.0000", memo: null },
  ],
  reversesId: null,
  reversedById: null,
  recurringTransactionId: null,
  postedAt: "2026-11-01T09:00:00.000Z",
  createdAt: "2026-11-01T09:00:00.000Z",
  ...overrides,
});
