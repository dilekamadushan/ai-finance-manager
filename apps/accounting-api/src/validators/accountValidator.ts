import { createNotFoundError, createUnprocessableError } from "@spiich/errors";
import type { AccountLookup, AccountSummary, CurrencyRef } from "../repositories/types.ts";
import { ACCOUNT_NOT_FOUND } from "./constants.ts";
import type { ParentCheck } from "./types.ts";

/** The account the service looked up; another user's account was not found either, so both answer 404. */
export const assertAccountFound = (account: AccountSummary | null): AccountSummary => {
  if (!account) throw createNotFoundError(ACCOUNT_NOT_FOUND);

  return account;
};

export const assertValidParent = (parent: AccountLookup | null, { type }: ParentCheck) => {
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

export const assertCurrencyFound = (currency: CurrencyRef | null): CurrencyRef => {
  if (!currency) {
    throw createUnprocessableError("Unknown currency", [
      { field: "currency", message: "Use a supported currency, e.g. SEK" },
    ]);
  }

  return currency;
};
