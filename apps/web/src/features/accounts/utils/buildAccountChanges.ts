import type { Account, UpdateAccountRequest } from "@spiich/shared";
import type { AccountFormValues } from "../types.ts";

/** Only what the form changed; locked fields are disabled, so they come back undefined and are left out. */
export const buildAccountChanges = (account: Account, values: Partial<AccountFormValues>): UpdateAccountRequest => {
  const changes: UpdateAccountRequest = {};
  const parentId = values.parentId === "" ? null : values.parentId;

  if (values.code !== undefined && values.code !== account.code) changes.code = values.code;

  if (values.name !== undefined && values.name.trim() !== account.name) changes.name = values.name;

  if (values.type !== undefined && values.type !== account.type) changes.type = values.type;

  if (parentId !== undefined && parentId !== account.parentId) changes.parentId = parentId;

  return changes;
};
