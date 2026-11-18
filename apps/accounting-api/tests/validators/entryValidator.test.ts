import { describe, expect, it } from "vitest";
import type { EntryHeader } from "../../src/repositories/types.ts";
import {
  assertCanPost,
  assertCanReverse,
  assertEntryCurrency,
  assertLineAccounts,
  assertRateFound,
} from "../../src/validators/entryValidator.ts";

const SEK = { id: "currency-sek", code: "SEK" };
const USD = { id: "currency-usd", code: "USD" };

const buildHeader = (overrides: Partial<EntryHeader> = {}): EntryHeader => ({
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
  postedAt: new Date("2026-11-13T08:00:00Z"),
  createdAt: new Date("2026-11-13T08:00:00Z"),
  ...overrides,
});

describe("assertCanPost", () => {
  it("returns a draft, answers 404 for a missing entry and 409 for one already posted", () => {
    const draft = buildHeader({ status: "draft", postedAt: null });

    expect(assertCanPost(draft)).toBe(draft);
    expect(() => assertCanPost(null)).toThrow(expect.objectContaining({ status: 404 }));
    expect(() => assertCanPost(buildHeader())).toThrow(expect.objectContaining({ status: 409 }));
  });
});

describe("assertCanReverse", () => {
  it("returns a posted entry, and refuses a missing (404), draft (422) or already reversed (409) one", () => {
    const posted = buildHeader();

    expect(assertCanReverse(posted)).toBe(posted);
    expect(() => assertCanReverse(null)).toThrow(expect.objectContaining({ status: 404 }));
    expect(() => assertCanReverse(buildHeader({ status: "draft" }))).toThrow(expect.objectContaining({ status: 422 }));

    expect(() => assertCanReverse(buildHeader({ reversedById: "entry-2" }))).toThrow(
      expect.objectContaining({ status: 409 })
    );
  });
});

describe("assertRateFound", () => {
  it("returns the stored rate, and names the currency and date on the currency field when there is none", () => {
    const storedRate = { rate: "11.50000000", effectiveDate: "2020-01-01" };

    expect(assertRateFound(storedRate, { currencyCode: "EUR", onDate: "2026-02-10" })).toBe(storedRate);

    expect(() => assertRateFound(null, { currencyCode: "EUR", onDate: "2019-06-01" })).toThrow(
      expect.objectContaining({
        status: 422,
        message: "No EUR exchange rate on or before 2019-06-01",
        fieldErrors: [{ field: "currency", message: "No stored rate for EUR on this date" }],
      })
    );
  });
});

describe("assertEntryCurrency", () => {
  it("uses a rate of 1 for the base currency and requires a rate for another one", () => {
    expect(assertEntryCurrency({ base: SEK, currency: SEK })).toEqual({ currency: SEK, base: SEK, exchangeRate: "1" });

    expect(assertEntryCurrency({ base: SEK, currency: USD, exchangeRate: "10.5" })).toMatchObject({
      exchangeRate: "10.5",
    });

    expect(() => assertEntryCurrency({ base: SEK, currency: USD })).toThrow(expect.objectContaining({ status: 422 }));

    expect(() => assertEntryCurrency({ base: SEK, currency: SEK, exchangeRate: "2" })).toThrow(
      expect.objectContaining({ status: 422 })
    );

    expect(() => assertEntryCurrency({ base: SEK, currency: null })).toThrow(expect.objectContaining({ status: 422 }));
  });
});

describe("assertLineAccounts", () => {
  it("refuses each line whose account is missing, archived or in another currency, by line", () => {
    const entryCurrency = { currency: SEK, base: SEK, exchangeRate: "1" };
    const accounts = [
      { id: "rent", code: "5010", archivedAt: null, currencyId: SEK.id },
      { id: "old", code: "5020", archivedAt: new Date(), currencyId: SEK.id },
      { id: "usd-bank", code: "1940", archivedAt: null, currencyId: USD.id },
    ];
    const lines = ["rent", "old", "usd-bank", "missing"].map((accountId) => ({
      accountId,
      side: "debit" as const,
      amount: "10",
    }));

    expect(() => assertLineAccounts({ lines: lines.slice(0, 1), accounts, entryCurrency })).not.toThrow();

    expect(() => assertLineAccounts({ lines, accounts, entryCurrency })).toThrow(
      expect.objectContaining({
        status: 422,
        fieldErrors: [
          { field: "lines.1.accountId", message: "Account 5020 is archived" },
          { field: "lines.2.accountId", message: "Account 1940 is in another currency than this entry" },
          { field: "lines.3.accountId", message: "Choose one of your accounts" },
        ],
      })
    );
  });
});
