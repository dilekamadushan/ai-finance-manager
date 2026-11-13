import type { Account, CurrencyCode } from "@spiich/shared";
import type { AccountRow } from "../repositories/types.ts";

export const buildAccountResponse = ({ archivedAt, currency, ...account }: AccountRow): Account => ({
  ...account,
  currency: currency as CurrencyCode,
  archived: archivedAt !== null,
});
