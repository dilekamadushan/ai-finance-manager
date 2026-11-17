import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../../entries/ledgerChangeKeys.ts";
import { archiveAccount } from "../requests/archiveAccount.ts";

/** Account names and the tree show in entries, reports and the dashboard too. */
export const useArchiveAccountMutation = () =>
  useMutation({ mutationFn: archiveAccount, meta: { invalidates: LEDGER_CHANGE_KEYS } });
