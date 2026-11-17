import { createConflictError, createNotFoundError, createUnprocessableError } from "@spiich/errors";
import { calculateNormalBalance } from "../mappers/reportMapper.ts";
import type { AccountLookup, AccountTreeNode, CurrencyRef } from "../repositories/types.ts";
import { ACCOUNT_ALREADY_ARCHIVED, ACCOUNT_IN_USE, ACCOUNT_NOT_ARCHIVED, ACCOUNT_NOT_FOUND } from "./constants.ts";
import type { AccountChangeCheck, ArchiveCheck, ParentCheck, ParentPlacement, RestoreCheck } from "./types.ts";

/** The account the service looked up; another user's account was not found either, so both answer 404. */
export const assertAccountFound = <Account>(account: Account | null): Account => {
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

const hasChildren = (tree: AccountTreeNode[], accountId: string) => tree.some((node) => node.parentId === accountId);

/** Code and type give existing entries their meaning, so they change only while nothing uses the account. */
export const assertCanChangeAccount = ({ account, changes, hasEntries }: AccountChangeCheck) => {
  const changesCode = changes.code !== undefined && changes.code !== account.code;
  const changesType = changes.type !== undefined && changes.type !== account.type;

  if (hasEntries && (changesCode || changesType)) {
    throw createConflictError(ACCOUNT_IN_USE);
  }
};

/** Sub-accounts share their parent's type, so an account with sub-accounts keeps its type. */
export const assertCanChangeType = (tree: AccountTreeNode[], accountId: string) => {
  if (hasChildren(tree, accountId)) {
    throw createUnprocessableError("This account has sub-accounts, so its type can't change", [
      { field: "type", message: "Move its sub-accounts first" },
    ]);
  }
};

/** A parent can't be the account itself or one of its own sub-accounts, or the tree would loop. */
export const assertParentOutsideBranch = ({ accountId, parentId, tree }: ParentPlacement) => {
  const parentsById = new Map(tree.map((node) => [node.id, node.parentId]));

  for (let ancestorId: string | null | undefined = parentId; ancestorId; ancestorId = parentsById.get(ancestorId)) {
    if (ancestorId === accountId) {
      throw createUnprocessableError("An account can't sit under itself or its own sub-account", [
        { field: "parentId", message: "Choose an account outside this one's branch" },
      ]);
    }
  }
};

/** Archiving keeps the history but hides the account, so it must be empty and have no active sub-accounts. */
export const assertCanArchive = ({ account, tree, totals }: ArchiveCheck) => {
  if (account.archivedAt) throw createConflictError(ACCOUNT_ALREADY_ARCHIVED);

  if (tree.some((node) => node.parentId === account.id && !node.archivedAt)) {
    throw createUnprocessableError("Archive its sub-accounts first");
  }

  if (totals && !calculateNormalBalance(totals).eq(0)) {
    throw createUnprocessableError("Only an account with a zero balance can be archived; move its balance first");
  }
};

export const assertCanRestore = ({ account, tree }: RestoreCheck) => {
  if (!account.archivedAt) throw createConflictError(ACCOUNT_NOT_ARCHIVED);

  const parent = tree.find((node) => node.id === account.parentId);

  if (parent?.archivedAt) throw createUnprocessableError("Restore its parent account first");
};
