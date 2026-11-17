import type { Account, CurrencyCode } from "@spiich/shared";
import type { AccountRow } from "../repositories/types.ts";

export const buildAccountResponse = (
  { archivedAt, currency, ...account }: AccountRow,
  hasEntries = false
): Account => ({
  ...account,
  currency: currency as CurrencyCode,
  archived: archivedAt !== null,
  hasEntries,
});

/** Each account, and whether any entry (draft or posted) uses it. */
export const buildAccountResponses = (accountRows: AccountRow[], accountIdsWithEntries: string[]) => {
  const idsWithEntries = new Set(accountIdsWithEntries);

  return accountRows.map((accountRow) => buildAccountResponse(accountRow, idsWithEntries.has(accountRow.id)));
};
