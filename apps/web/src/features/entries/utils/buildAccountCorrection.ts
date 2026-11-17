import type { AccountCorrectionRequest, EntrySide } from "@spiich/shared";
import type { AccountCorrectionInput, EntryLineValues } from "../types.ts";

const readLineSide = (line: EntryLineValues): EntrySide => (line.debit ? "debit" : "credit");

const buildAccountKeys = (lines: { accountId: string; side: string }[]) =>
  lines
    .map((line) => `${line.side}:${line.accountId}`)
    .sort()
    .join("|");

/** The accounts posted, when the user changed the AI draft's accounts; null when only amounts or text changed. */
export const buildAccountCorrection = ({
  aiDraftEntry,
  values,
  accounts,
}: AccountCorrectionInput): AccountCorrectionRequest | null => {
  const postedLines = values.lines.map((line) => ({ accountId: line.accountId, side: readLineSide(line) }));

  if (buildAccountKeys(postedLines) === buildAccountKeys(aiDraftEntry.lines)) return null;

  const accountsById = new Map(accounts.map((account) => [account.id, account]));

  return {
    description: values.description.trim(),
    accounts: postedLines.flatMap((line) => {
      const account = accountsById.get(line.accountId);

      return account ? [{ side: line.side, account: `${account.code} ${account.name}` }] : [];
    }),
  };
};
