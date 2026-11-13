import type { JournalEntry } from "@spiich/shared";
import type { TransactionListItem } from "@/api/transactions/types.ts";
import { anomalyNotes } from "./anomalyNotes.ts";

export const toListItem = (entry: JournalEntry): TransactionListItem => ({
  ...entry,
  amount: entry.total,
  anomalyNote: anomalyNotes[entry.id] ?? null,
});
