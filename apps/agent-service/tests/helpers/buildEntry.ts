import type { JournalEntry } from "@spiich/shared";

export const buildEntry = (overrides: Partial<JournalEntry> = {}): JournalEntry => ({
  id: "3f0c1a2b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
  number: "JE-1060",
  date: "2026-11-13",
  description: "Office rent",
  status: "draft",
  currency: "SEK",
  exchangeRate: "1.00000000",
  total: "200.0000",
  lines: [
    { accountId: "acc-5010", side: "debit", amount: "200.0000", memo: null },
    { accountId: "acc-1930", side: "credit", amount: "200.0000", memo: null },
  ],
  reversesId: null,
  reversedById: null,
  recurringTransactionId: null,
  postedAt: null,
  createdAt: "2026-11-13T09:00:00.000Z",
  ...overrides,
});
