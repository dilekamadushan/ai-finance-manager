import type { JournalEntry } from "@spiich/shared";
import type { PeriodRecords } from "../types.ts";

const describeEntry = (entry: JournalEntry, accountCodes: Map<string, string>) => {
  const lines = entry.lines
    .map((line) => `${line.side} ${accountCodes.get(line.accountId) ?? line.accountId} ${line.amount}`)
    .join(", ");

  return `- ${entry.number} · ${entry.date} · ${entry.description} · ${lines}`;
};

/** The chart of accounts and every entry in the period, one line each, compact enough to read in full. */
export const describePeriodEntries = ({ accounts, entries }: PeriodRecords) => {
  const accountCodes = new Map(accounts.map((account) => [account.id, account.code]));
  const accountLines = accounts.map((account) => `- ${account.code} ${account.name} (${account.type})`).join("\n");
  const entryLines = entries.map((entry) => describeEntry(entry, accountCodes)).join("\n");

  return `Accounts:\n${accountLines}\n\nPosted entries in the period (${entries.length}):\n${entryLines || "None."}`;
};
