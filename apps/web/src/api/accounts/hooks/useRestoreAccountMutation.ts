import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../../entries/ledgerChangeKeys.ts";
import { restoreAccount } from "../requests/restoreAccount.ts";

/** Account names and the tree show in entries, reports and the dashboard too. */
export const useRestoreAccountMutation = () =>
  useMutation({ mutationFn: restoreAccount, meta: { invalidates: LEDGER_CHANGE_KEYS } });
