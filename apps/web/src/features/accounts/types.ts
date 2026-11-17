import type { UseFormSetError } from "react-hook-form";
import type { Account, AccountType } from "@spiich/shared";
import type { z } from "zod";
import type { accountFormSchema } from "./accountFormSchema.ts";

export type AccountFormValues = z.infer<typeof accountFormSchema>;

/** An account in the list, `depth` levels under its top parent, with how many sub-accounts are shown under it. */
export type AccountTreeRow = { account: Account; depth: number; childCount: number };

export type AccountTreeSection = { type: AccountType; label: string; rows: AccountTreeRow[] };

export type BranchOptions = { account: Account; depth: number; childrenByParent: Map<string, Account[]> };

/** Who a parent picker is for: accounts of `type`, never `accountId` itself or its own sub-accounts. */
export type ParentChoiceOptions = { type: AccountType; accountId: string | null };

export type AccountsToolbarProps = {
  search: string;
  showArchived: boolean;
  onSearchChange: (search: string) => void;
  onShowArchivedChange: (showArchived: boolean) => void;
};

export type AccountsTableProps = {
  sections: AccountTreeSection[];
  openId: string | null;
  onOpen: (accountId: string) => void;
};

export type AccountRowProps = { row: AccountTreeRow; isOpen: boolean; onOpen: (accountId: string) => void };

/** `account` is null when adding one. */
export type AccountPanelProps = { account: Account | null; accounts: Account[]; onClose: () => void };

export type AccountFormProps = { account: Account | null; accounts: Account[]; onSaved: () => void };

export type ArchiveAccountProps = { account: Account };

export type SaveAccountOptions = {
  account: Account | null;
  setError: UseFormSetError<AccountFormValues>;
  onSaved: () => void;
};
