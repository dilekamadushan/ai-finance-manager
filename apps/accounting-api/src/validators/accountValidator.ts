import { createUnprocessableError } from "@spiich/errors";
import { findAccount } from "../repositories/accountsRepository.ts";
import { findCurrencyByCode } from "../repositories/currenciesRepository.ts";
import { findUserBaseCurrency } from "../repositories/usersRepository.ts";
import type { CurrencyChoice, ParentCheck } from "./types.ts";

export const assertValidParent = async ({ databaseExecutor, userId, parentId, type }: ParentCheck) => {
  const parent = await findAccount(databaseExecutor, { userId, accountId: parentId });

  if (!parent) {
    throw createUnprocessableError("Parent account not found", [
      { field: "parentId", message: "Choose one of your accounts" },
    ]);
  }

  if (parent.archivedAt) {
    throw createUnprocessableError("Parent account is archived", [
      { field: "parentId", message: "Choose an active account" },
    ]);
  }

  if (parent.type !== type) {
    throw createUnprocessableError("Parent account has a different type", [
      { field: "parentId", message: `Choose a parent of type ${type}` },
    ]);
  }
};

export const resolveAccountCurrency = async ({ databaseExecutor, userId, currencyCode }: CurrencyChoice) => {
  const currency = currencyCode
    ? await findCurrencyByCode(databaseExecutor, currencyCode)
    : await findUserBaseCurrency(databaseExecutor, userId);

  if (!currency) {
    throw createUnprocessableError("Unknown currency", [
      { field: "currency", message: "Use a supported currency, e.g. SEK" },
    ]);
  }

  return currency;
};
