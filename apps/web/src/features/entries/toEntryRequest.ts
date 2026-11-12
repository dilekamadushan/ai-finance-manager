import type { CurrencyCode } from "@spiich/shared";
import { BASE_CURRENCY } from "@spiich/shared";
import type { NewEntryRequest } from "@/api/entries/types.ts";
import { normalizeAmount } from "@/lib/money/normalizeAmount.ts";
import type { EntryFormValues } from "./types.ts";

export const toEntryRequest = (values: EntryFormValues, post: boolean): NewEntryRequest => ({
  date: values.date,
  description: values.description.trim(),
  currency: values.currency as CurrencyCode,
  exchangeRate: values.currency === BASE_CURRENCY ? "1" : values.exchangeRate,
  lines: values.lines.map((line) => ({
    accountId: line.accountId,
    debit: line.debit ? normalizeAmount(line.debit) : null,
    credit: line.credit ? normalizeAmount(line.credit) : null,
    memo: line.memo || null,
  })),
  post,
});
