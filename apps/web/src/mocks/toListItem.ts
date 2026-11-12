import type { JournalEntry } from "@spiich/shared";
import type { TransactionListItem } from "@/api/transactions/types.ts";
import { sumAmounts } from "@/lib/money/sumAmounts.ts";
import { anomalyNotes } from "./anomalyNotes.ts";

export const toListItem = (entry: JournalEntry): TransactionListItem => ({
  ...entry,
  amount: sumAmounts(entry.lines.map((line) => line.debit)),
  anomalyNote: anomalyNotes[entry.id] ?? null,
});
