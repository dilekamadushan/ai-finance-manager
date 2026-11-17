import type { Account } from "@spiich/shared";
import { ACCOUNT_TYPE_GROUPS } from "@/lib/accounts/constants.ts";
import type { AccountTreeRow, AccountTreeSection, BranchOptions } from "../types.ts";

/** Adds an account and, under it, its sub-accounts in code order. */
const addBranch = (rows: AccountTreeRow[], { account, depth, childrenByParent }: BranchOptions) => {
  const children = childrenByParent.get(account.id) ?? [];

  rows.push({ account, depth, childCount: children.length });
  children.forEach((child) => addBranch(rows, { account: child, depth: depth + 1, childrenByParent }));
};

const isSearchMatch = (account: Account, search: string) =>
  `${account.code} ${account.name}`.toLowerCase().includes(search.toLowerCase());

/**
 * One section per account type with each account under its parent. While searching, matches are listed flat: a
 * match's parent may not match. An account whose parent isn't in the list (archived and hidden) starts a branch.
 */
export const buildAccountTree = (accounts: Account[], search: string): AccountTreeSection[] => {
  const sortedAccounts = [...accounts].sort((first, second) => first.code.localeCompare(second.code));
  const accountIds = new Set(sortedAccounts.map((account) => account.id));
  const childrenByParent = new Map<string, Account[]>();

  sortedAccounts.forEach((account) => {
    if (account.parentId && accountIds.has(account.parentId)) {
      childrenByParent.set(account.parentId, [...(childrenByParent.get(account.parentId) ?? []), account]);
    }
  });

  return ACCOUNT_TYPE_GROUPS.map(({ type, label }) => {
    const ofType = sortedAccounts.filter((account) => account.type === type);
    const rows: AccountTreeRow[] = [];

    if (search) {
      ofType
        .filter((account) => isSearchMatch(account, search))
        .forEach((account) => rows.push({ account, depth: 0, childCount: 0 }));
    } else {
      ofType
        .filter((account) => !account.parentId || !accountIds.has(account.parentId))
        .forEach((account) => addBranch(rows, { account, depth: 0, childrenByParent }));
    }

    return { type, label, rows };
  });
};
