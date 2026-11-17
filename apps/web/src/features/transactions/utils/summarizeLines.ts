import type { Account, JournalLine } from "@spiich/shared";
import { ENTRY_SIDE_SHORT_LABELS } from "@/lib/accounts/constants.ts";

export const summarizeLines = (lines: JournalLine[], accountsById: Map<string, Account>) => {
  if (lines.length > 2) return `Split · ${lines.length} accounts`;

  return lines
    .map((line) => {
      const account = accountsById.get(line.accountId);
      const label = account ? `${account.code} ${account.name}` : line.accountId;

      return `${ENTRY_SIDE_SHORT_LABELS[line.side]} ${label}`;
    })
    .join(" · ");
};
