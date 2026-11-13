import { describe, expect, it } from "vitest";
import { entryFormSchema } from "@/features/entries/entryFormSchema.ts";
import type { EntryFormValues } from "@/features/entries/types.ts";

const validEntry: EntryFormValues = {
  date: "2026-11-12",
  description: "Office rent",
  currency: "USD",
  exchangeRate: "1",
  lines: [
    { accountId: "acc-6000", debit: "2000.00", credit: "", memo: "" },
    { accountId: "acc-1010", debit: "", credit: "2000.00", memo: "" },
  ],
};

describe("entryFormSchema", () => {
  it("accepts a valid two-line entry", () => {
    expect(entryFormSchema.safeParse(validEntry).success).toBe(true);
  });

  it("rejects a line with both a debit and a credit", () => {
    const entry = { ...validEntry, lines: [{ ...validEntry.lines[0]!, credit: "5.00" }, validEntry.lines[1]!] };

    expect(entryFormSchema.safeParse(entry).success).toBe(false);
  });

  it("rejects an entry with fewer than two lines", () => {
    expect(entryFormSchema.safeParse({ ...validEntry, lines: [validEntry.lines[0]!] }).success).toBe(false);
  });

  it("requires an exchange rate for a foreign currency", () => {
    expect(entryFormSchema.safeParse({ ...validEntry, currency: "EUR", exchangeRate: "" }).success).toBe(false);
    expect(entryFormSchema.safeParse({ ...validEntry, currency: "EUR", exchangeRate: "1.08" }).success).toBe(true);
  });
});
