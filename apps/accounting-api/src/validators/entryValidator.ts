import { createConflictError, createNotFoundError, createUnprocessableError } from "@spiich/errors";
import type { FieldError } from "@spiich/shared";
import Big from "big.js";
import { MONEY_SCALE } from "../mappers/constants.ts";
import { sumSide } from "../mappers/entryMapper.ts";
import type { LineInput } from "../mappers/types.ts";
import type { EntryHeader, LineAccount, StoredRate } from "../repositories/types.ts";
import { ENTRY_NOT_FOUND } from "./constants.ts";
import { assertCurrencyFound } from "./accountValidator.ts";
import type { EntryCurrency, EntryCurrencyCheck, LineAccountCheck, RateSearch } from "./types.ts";

// The database trigger checks the balance again at commit; this gives the user a clear 422 first.
export const assertBalanced = (lines: readonly Pick<LineInput, "side" | "amount">[]) => {
  const debits = sumSide(lines, "debit");
  const credits = sumSide(lines, "credit");

  if (!debits.eq(credits)) {
    throw createUnprocessableError(
      `Debits ${debits.toFixed(MONEY_SCALE)} and credits ${credits.toFixed(MONEY_SCALE)} must be equal before posting`,
      [{ field: "lines", message: "Entry is not balanced" }]
    );
  }
};

export const assertEntryFound = (entry: EntryHeader | null): EntryHeader => {
  if (!entry) throw createNotFoundError(ENTRY_NOT_FOUND);

  return entry;
};

/** Only a draft can be posted. */
export const assertCanPost = (entry: EntryHeader | null): EntryHeader => {
  const draft = assertEntryFound(entry);

  if (draft.status === "posted") throw createConflictError("This entry is already posted");

  return draft;
};

/** Only a draft can be changed; a posted entry is corrected by reversing it. */
export const assertCanUpdateDraft = (entry: EntryHeader | null): EntryHeader => {
  const draft = assertEntryFound(entry);

  if (draft.status === "posted") {
    throw createConflictError("Posted entries can't be changed; reverse the entry instead");
  }

  return draft;
};

/** Only a posted entry that hasn't been reversed yet can be reversed. */
export const assertCanReverse = (entry: EntryHeader | null): EntryHeader => {
  const original = assertEntryFound(entry);

  if (original.status !== "posted") {
    throw createUnprocessableError("Only posted entries can be reversed; delete or edit the draft instead");
  }

  if (original.reversedById) throw createConflictError("This entry has already been reversed");

  return original;
};

/** An entry in another currency needs a stored rate into the base currency on its date. */
export const assertRateFound = (storedRate: StoredRate | null, { currencyCode, onDate }: RateSearch) => {
  if (!storedRate) {
    throw createUnprocessableError(`No ${currencyCode} exchange rate on or before ${onDate}`, [
      { field: "currency", message: `No stored rate for ${currencyCode} on this date` },
    ]);
  }

  return storedRate;
};

// Rate to the base currency: exactly 1 for the base itself, required for any other currency.
export const assertEntryCurrency = ({ base, currency, exchangeRate }: EntryCurrencyCheck): EntryCurrency => {
  if (!base) throw new Error("The user has no base currency");

  const entryCurrency = assertCurrencyFound(currency);

  if (entryCurrency.id === base.id) {
    if (exchangeRate && !Big(exchangeRate).eq(1)) {
      throw createUnprocessableError("The base currency has a rate of 1", [
        { field: "exchangeRate", message: "Use 1 or leave it out" },
      ]);
    }

    return { currency: entryCurrency, base, exchangeRate: "1" };
  }

  if (!exchangeRate || Big(exchangeRate).lte(0)) {
    throw createUnprocessableError(`Enter the rate from ${entryCurrency.code} to ${base.code}`, [
      { field: "exchangeRate", message: "Required for a foreign currency" },
    ]);
  }

  return { currency: entryCurrency, base, exchangeRate };
};

const readLineAccountError = (account: LineAccount | undefined, allowedCurrencyIds: string[]) => {
  if (!account) return "Choose one of your accounts";

  if (account.archivedAt) return `Account ${account.code} is archived`;

  if (!allowedCurrencyIds.includes(account.currencyId)) {
    return `Account ${account.code} is in another currency than this entry`;
  }

  return null;
};

/** Every line's account must be the user's, active, and in the entry's currency or the base currency. */
export const assertLineAccounts = ({ lines, accounts, entryCurrency }: LineAccountCheck) => {
  const accountsById = new Map(accounts.map((account) => [account.id, account]));
  const allowedCurrencyIds = [entryCurrency.currency.id, entryCurrency.base.id];
  const fieldErrors: FieldError[] = lines.flatMap((line, index) => {
    const message = readLineAccountError(accountsById.get(line.accountId), allowedCurrencyIds);

    return message ? [{ field: `lines.${index}.accountId`, message }] : [];
  });

  if (fieldErrors.length > 0) {
    throw createUnprocessableError("Some lines use accounts that can't be used here", fieldErrors);
  }
};
