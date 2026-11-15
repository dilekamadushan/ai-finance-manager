import type { CreateEntryRequest } from "@spiich/shared";
import { BASE_CURRENCY } from "@spiich/shared";
import { normalizeAmount } from "@/lib/money/normalizeAmount.ts";
import type { EntryFormValues } from "../types.ts";

export const buildEntryRequest = (values: EntryFormValues): CreateEntryRequest => ({
  date: values.date,
  description: values.description.trim(),
  currency: values.currency,
  exchangeRate: values.currency === BASE_CURRENCY ? "1" : values.exchangeRate,
  lines: values.lines.map((line) => ({
    accountId: line.accountId,
    side: line.debit ? "debit" : "credit",
    amount: normalizeAmount(line.debit || line.credit),
    memo: line.memo || null,
  })),
});
