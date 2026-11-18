import type { CreateEntryRequest } from "@spiich/shared";
import { normalizeAmount } from "@/lib/money/normalizeAmount.ts";
import type { EntryFormValues } from "../types.ts";

export const buildEntryRequest = (values: EntryFormValues): CreateEntryRequest => ({
  date: values.date,
  description: values.description.trim(),
  currency: values.currency,
  lines: values.lines.map((line) => ({
    accountId: line.accountId,
    side: line.debit ? "debit" : "credit",
    amount: normalizeAmount(line.debit || line.credit),
    memo: line.memo || null,
  })),
});
