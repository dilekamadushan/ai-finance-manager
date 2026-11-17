import type { EntrySide, JournalEntry } from "@spiich/shared";
import type { EvalStack } from "../types.ts";

/** The account on the draft's first line on that side, to check what it means (expense, bank, receivable…). */
export const findDraftAccount = (stack: EvalStack, draft: JournalEntry | null, side: EntrySide) => {
  const line = draft?.lines.find((candidate) => candidate.side === side);

  return line ? stack.accountsById.get(line.accountId) : undefined;
};
