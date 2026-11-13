import { createUnprocessableError } from "@spiich/errors";
import type { FieldError } from "@spiich/shared";
import Big from "big.js";
import { findAccountsByIds } from "../repositories/accountsRepository.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import { MONEY_SCALE } from "../mappers/constants.ts";
import { sumSide } from "../mappers/entryMapper.ts";
import type { LineInput } from "../mappers/types.ts";
import type { EntryCurrency, EntryCurrencyRequest, LineAccountCheck } from "./types.ts";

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

// Rate to the base currency: exactly 1 for the base itself, required for any other currency.
export const resolveEntryCurrency = async ({
  databaseExecutor,
  userId,
  currencyCode,
  exchangeRate,
}: EntryCurrencyRequest): Promise<EntryCurrency> => {
  const base = await findUserBaseCurrency(databaseExecutor, userId);

  if (!base) throw new Error(`User ${userId} has no base currency`);

  const currency = currencyCode ? await findCurrencyByCode(databaseExecutor, currencyCode) : base;

  if (!currency) {
    throw createUnprocessableError("Unknown currency", [
      { field: "currency", message: "Use a supported currency, e.g. SEK" },
    ]);
  }

  if (currency.id === base.id) {
    if (exchangeRate && !Big(exchangeRate).eq(1)) {
      throw createUnprocessableError("The base currency has a rate of 1", [
        { field: "exchangeRate", message: "Use 1 or leave it out" },
      ]);
    }

    return { currency, base, exchangeRate: "1" };
  }

  if (!exchangeRate || Big(exchangeRate).lte(0)) {
    throw createUnprocessableError(`Enter the rate from ${currency.code} to ${base.code}`, [
      { field: "exchangeRate", message: "Required for a foreign currency" },
    ]);
  }

  return { currency, base, exchangeRate };
};

export const assertLineAccounts = async ({ databaseExecutor, userId, lines, allowedCurrencyIds }: LineAccountCheck) => {
  const accountIds = [...new Set(lines.map((line) => line.accountId))];
  const accounts = new Map(
    (await findAccountsByIds(databaseExecutor, { userId, accountIds })).map((account) => [account.id, account])
  );
  const fieldErrors: FieldError[] = [];

  lines.forEach((line, index) => {
    const account = accounts.get(line.accountId);
    const field = `lines.${index}.accountId`;

    if (!account) fieldErrors.push({ field, message: "Choose one of your accounts" });
    else if (account.archivedAt) fieldErrors.push({ field, message: `Account ${account.code} is archived` });
    else if (!allowedCurrencyIds.includes(account.currencyId)) {
      fieldErrors.push({ field, message: `Account ${account.code} is in another currency than this entry` });
    }
  });

  if (fieldErrors.length > 0) {
    throw createUnprocessableError("Some lines use accounts that can't be used here", fieldErrors);
  }
};
