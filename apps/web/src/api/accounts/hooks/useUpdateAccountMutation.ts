import { useMutation } from "@tanstack/react-query";
import { LEDGER_CHANGE_KEYS } from "../../entries/ledgerChangeKeys.ts";
import { updateAccount } from "../requests/updateAccount.ts";

/** Account names and the tree show in entries, reports and the dashboard too. */
export const useUpdateAccountMutation = () =>
  useMutation({ mutationFn: updateAccount, meta: { invalidates: LEDGER_CHANGE_KEYS } });
