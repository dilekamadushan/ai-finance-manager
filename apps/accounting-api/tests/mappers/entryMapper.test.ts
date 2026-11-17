import { describe, expect, it } from "vitest";
import {
  buildEntryListFilter,
  buildEntryResponse,
  buildNewLines,
  buildReversalEntry,
  buildReversalLines,
} from "../../src/mappers/entryMapper.ts";
import type { EntryHeader, EntryLineRow } from "../../src/repositories/types.ts";

const header: EntryHeader = {
  id: "entry-1",
  number: 1016,
  entryDate: "2026-11-13",
  description: "Office rent",
  status: "posted",
  currency: "SEK",
  exchangeRate: "1.00000000",
  reversesId: null,
  reversedById: null,
  recurringTransactionId: null,
  postedAt: new Date("2026-11-13T08:35:39Z"),
  createdAt: new Date("2026-11-13T08:35:39Z"),
};

const lines: EntryLineRow[] = [
  { entryId: "entry-1", lineNo: 1, accountId: "rent", side: "debit", amount: "1200.0000", memo: null },
  { entryId: "entry-1", lineNo: 2, accountId: "bank", side: "credit", amount: "1200.0000", memo: "December" },
];

describe("buildEntryResponse", () => {
  it("prefixes the number, totals the debits and keeps only the API fields on lines", () => {
    expect(buildEntryResponse(header, lines)).toMatchObject({
      number: "JE-1016",
      date: "2026-11-13",
      total: "1200.0000",
      postedAt: "2026-11-13T08:35:39.000Z",
      lines: [
        { accountId: "rent", side: "debit", amount: "1200.0000", memo: null },
        { accountId: "bank", side: "credit", amount: "1200.0000", memo: "December" },
      ],
    });
  });
});

describe("buildNewLines and buildReversalLines", () => {
  const input = [
    { accountId: "rent", side: "debit" as const, amount: "1200" },
    { accountId: "bank", side: "credit" as const, amount: "1200", memo: "December" },
  ];

  it("numbers lines from 1 and stores a missing memo as null", () => {
    expect(buildNewLines(input)).toEqual([
      { lineNo: 1, accountId: "rent", side: "debit", amount: "1200", memo: null },
      { lineNo: 2, accountId: "bank", side: "credit", amount: "1200", memo: "December" },
    ]);
  });

  it("swaps every side for a reversal and keeps accounts and amounts", () => {
    expect(buildReversalLines(input).map(({ accountId, side, amount }) => ({ accountId, side, amount }))).toEqual([
      { accountId: "rent", side: "credit", amount: "1200" },
      { accountId: "bank", side: "debit", amount: "1200" },
    ]);
  });
});

describe("buildEntryListFilter", () => {
  it("turns page and page size into limit and offset, and a left-out date into no limit", () => {
    expect(buildEntryListFilter("user-1", { status: "draft", search: "rent", page: 3, pageSize: 10 })).toEqual({
      userId: "user-1",
      status: "draft",
      search: "rent",
      from: null,
      to: null,
      limit: 10,
      offset: 20,
    });
  });
});

describe("buildReversalEntry", () => {
  it("reverses into the same currency and rate, on the given date, pointing back at the original", () => {
    expect(
      buildReversalEntry({ userId: "user-1", original: header, currencyId: "currency-sek", entryDate: "2026-11-20" })
    ).toEqual({
      userId: "user-1",
      entryDate: "2026-11-20",
      description: "Reversal of JE-1016",
      currencyId: "currency-sek",
      exchangeRate: header.exchangeRate,
      reversesId: header.id,
    });
  });
});
