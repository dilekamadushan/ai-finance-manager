import type { Account } from "@spiich/shared";
import type { ParentChoiceOptions } from "../types.ts";

/** The account and every account under it, at any depth. */
const collectBranchIds = (accounts: Account[], accountId: string) => {
  const branchIds = new Set([accountId]);

  for (let added = true; added;) {
    added = false;

    accounts.forEach((account) => {
      if (account.parentId && branchIds.has(account.parentId) && !branchIds.has(account.id)) {
        branchIds.add(account.id);
        added = true;
      }
    });
  }

  return branchIds;
};

/** Active accounts of the same type, outside the account's own branch: the parents the API would accept. */
export const listParentChoices = (accounts: Account[], { type, accountId }: ParentChoiceOptions) => {
  const branchIds = accountId ? collectBranchIds(accounts, accountId) : new Set<string>();

  return accounts.filter((account) => account.type === type && !account.archived && !branchIds.has(account.id));
};
