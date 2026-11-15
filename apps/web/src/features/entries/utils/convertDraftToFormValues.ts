import type { JournalEntry } from "@spiich/shared";
import { formatPlainAmount } from "@/lib/money/formatPlainAmount.ts";
import { createEmptyEntryValues } from "./createEmptyEntryValues.ts";
import type { EntryFormValues } from "../types.ts";

/** The agent's saved draft as form values, so the user can review or change it before posting. */
export const convertDraftToFormValues = (entry: JournalEntry): EntryFormValues => ({
  ...createEmptyEntryValues(),
  date: entry.date,
  description: entry.description,
  currency: entry.currency,
  exchangeRate: formatPlainAmount(entry.exchangeRate),
  lines: entry.lines.map((line) => ({
    accountId: line.accountId,
    debit: line.side === "debit" ? formatPlainAmount(line.amount) : "",
    credit: line.side === "credit" ? formatPlainAmount(line.amount) : "",
    memo: line.memo ?? "",
  })),
});
