import type { JournalEntry } from "@spiich/shared";
import { BANK_ACCOUNT_ID, ENTRY_ID, RENT_ACCOUNT_ID } from "./constants.ts";

export const buildEntry = (overrides: Partial<JournalEntry> = {}): JournalEntry => ({
  id: ENTRY_ID,
  number: "JE-1018",
  date: "2026-11-13",
  description: "Office rent, December",
  status: "draft",
  currency: "SEK",
  exchangeRate: "1.00000000",
  total: "12000.0000",
  lines: [
    { accountId: RENT_ACCOUNT_ID, side: "debit", amount: "12000.0000", memo: null },
    { accountId: BANK_ACCOUNT_ID, side: "credit", amount: "12000.0000", memo: null },
  ],
  reversesId: null,
  reversedById: null,
  recurringTransactionId: null,
  postedAt: null,
  createdAt: "2026-11-13T09:00:00.000Z",
  ...overrides,
});
